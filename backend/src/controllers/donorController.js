const db = require('../config/db');

exports.getDonors = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM donors ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.addDonor = async (req, res) => {
  const { name, phone, email, blood_group, age, gender, address } = req.body;

  try {
    const [result] = await db.execute(
      'INSERT INTO donors (name, phone, email, blood_group, age, gender, address) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [name, phone, email, blood_group, age, gender, address]
    );
    res.status(201).json({ message: 'Donor added successfully', donor_id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateDonor = async (req, res) => {
  const { id } = req.params;
  const { name, phone, email, blood_group, age, gender, address } = req.body;

  try {
    await db.execute(
      'UPDATE donors SET name = ?, phone = ?, email = ?, blood_group = ?, age = ?, gender = ?, address = ? WHERE donor_id = ?',
      [name, phone, email, blood_group, age, gender, address, id]
    );
    res.json({ message: 'Donor updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteDonor = async (req, res) => {
  const { id } = req.params;

  try {
    await db.execute('DELETE FROM donors WHERE donor_id = ?', [id]);
    res.json({ message: 'Donor deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
