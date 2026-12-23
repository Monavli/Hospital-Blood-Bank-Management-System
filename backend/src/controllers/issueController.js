const db = require('../config/db');

exports.issueBlood = async (req, res) => {
  const { request_id, unit_id, quantity } = req.body;
  const issued_by = req.user.id;

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    // 1. Get request info
    const [requestRows] = await connection.execute(
      'SELECT * FROM blood_requests WHERE request_id = ?',
      [request_id]
    );
    const request = requestRows[0];

    if (!request) {
      throw new Error('Request not found');
    }

    // 2. Get unit info
    const [unitRows] = await connection.execute(
      'SELECT * FROM blood_units WHERE unit_id = ?',
      [unit_id]
    );
    const unit = unitRows[0];

    if (!unit || unit.status !== 'available') {
      throw new Error('Blood unit not available');
    }

    if (unit.blood_group !== request.blood_group) {
      throw new Error('Blood group mismatch');
    }

    if (unit.quantity < quantity) {
      throw new Error('Insufficient quantity in unit');
    }

    // 3. Record issue
    await connection.execute(
      'INSERT INTO blood_issues (request_id, unit_id, blood_group, quantity, issued_by) VALUES (?, ?, ?, ?, ?)',
      [request_id, unit_id, unit.blood_group, quantity, issued_by]
    );

    // 4. Update blood unit quantity/status
    const remainingQuantity = unit.quantity - quantity;
    const newStatus = remainingQuantity === 0 ? 'issued' : 'available';
    await connection.execute(
      'UPDATE blood_units SET quantity = ?, status = ? WHERE unit_id = ?',
      [remainingQuantity, newStatus, unit_id]
    );

    // 5. Update request status
    await connection.execute(
      'UPDATE blood_requests SET status = "fulfilled" WHERE request_id = ?',
      [request_id]
    );

    await connection.commit();
    res.json({ message: 'Blood issued successfully' });
  } catch (err) {
    await connection.rollback();
    console.error(err);
    res.status(500).json({ message: err.message || 'Server error' });
  } finally {
    connection.release();
  }
};

exports.getIssues = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT bi.*, p.name as patient_name, u.name as issued_by_name
      FROM blood_issues bi
      JOIN blood_requests br ON bi.request_id = br.request_id
      JOIN patients p ON br.patient_id = p.patient_id
      JOIN users u ON bi.issued_by = u.user_id
      ORDER BY bi.issue_date DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
