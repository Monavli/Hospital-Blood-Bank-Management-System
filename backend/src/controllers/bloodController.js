const db = require('../config/db');

exports.getInventory = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT bu.*, d.name as donor_name 
      FROM blood_units bu 
      LEFT JOIN donors d ON bu.donor_id = d.donor_id 
      ORDER BY bu.expiry_date ASC
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.addBloodUnit = async (req, res) => {
  const { blood_group, quantity, collection_date, expiry_date, donor_id } = req.body;

  try {
    const [result] = await db.execute(
      'INSERT INTO blood_units (blood_group, quantity, collection_date, expiry_date, donor_id) VALUES (?, ?, ?, ?, ?)',
      [blood_group, quantity, collection_date, expiry_date, donor_id]
    );
    res.status(201).json({ message: 'Blood unit added successfully', unit_id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateBloodUnit = async (req, res) => {
  const { id } = req.params;
  const { blood_group, quantity, collection_date, expiry_date, status } = req.body;

  try {
    await db.execute(
      'UPDATE blood_units SET blood_group = ?, quantity = ?, collection_date = ?, expiry_date = ?, status = ? WHERE unit_id = ?',
      [blood_group, quantity, collection_date, expiry_date, status, id]
    );
    res.json({ message: 'Blood unit updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteBloodUnit = async (req, res) => {
  const { id } = req.params;

  try {
    await db.execute('DELETE FROM blood_units WHERE unit_id = ?', [id]);
    res.json({ message: 'Blood unit deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getBloodStats = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT blood_group, SUM(quantity) as total_units 
      FROM blood_units 
      WHERE status = 'available' AND expiry_date > CURDATE()
      GROUP BY blood_group
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
