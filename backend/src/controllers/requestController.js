const db = require('../config/db');

exports.getRequests = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT br.*, p.name as patient_name, p.age as patient_age, p.ward as patient_ward
      FROM blood_requests br
      LEFT JOIN patients p ON br.patient_id = p.patient_id
      ORDER BY 
        CASE 
          WHEN br.emergency_level = 'critical' THEN 1
          WHEN br.emergency_level = 'urgent' THEN 2
          ELSE 3
        END,
        br.request_date DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.addRequest = async (req, res) => {
  const { patient_name, patient_age, blood_group, quantity, emergency_level, notes } = req.body;

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    // 1. Create the patient first to get a unique patient_id
    const [patientResult] = await connection.execute(
      'INSERT INTO patients (name, age, blood_group) VALUES (?, ?, ?)',
      [patient_name, patient_age || 0, blood_group]
    );
    const patient_id = patientResult.insertId;

    // 2. Create the blood request linked to this new patient
    const [result] = await connection.execute(
      'INSERT INTO blood_requests (patient_id, blood_group, quantity, emergency_level, notes) VALUES (?, ?, ?, ?, ?)',
      [patient_id, blood_group, quantity, emergency_level, notes]
    );

    await connection.commit();
    res.status(201).json({ 
      message: 'Blood request and patient entry created successfully', 
      request_id: result.insertId,
      patient_id: patient_id
    });
  } catch (err) {
    await connection.rollback();
    console.error(err);
    res.status(500).json({ message: 'Server error while creating request' });
  } finally {
    connection.release();
  }
};

exports.updateRequestStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    await db.execute('UPDATE blood_requests SET status = ? WHERE request_id = ?', [status, id]);
    res.json({ message: 'Request status updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
