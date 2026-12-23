const db = require('../config/db');

exports.getDashboardStats = async (req, res) => {
  try {
    // Total Inventory
    const [totalBlood] = await db.query('SELECT SUM(quantity) as total FROM blood_units WHERE status = "available" AND expiry_date > CURDATE()');
    
    // Low Stock Alert (Threshold < 10 units per group)
    const [lowStock] = await db.query('SELECT blood_group, SUM(quantity) as total FROM blood_units WHERE status = "available" AND expiry_date > CURDATE() GROUP BY blood_group HAVING total < 10');
    
    // Active Requests (Pending/Approved)
    const [activeRequests] = await db.query('SELECT COUNT(*) as total FROM blood_requests WHERE status IN ("pending", "approved")');
    
    // Total Donors
    const [totalDonors] = await db.query('SELECT COUNT(*) as total FROM donors');

    // Recent Requests
    const [recentRequests] = await db.query(`
      SELECT br.*, p.name as patient_name 
      FROM blood_requests br 
      JOIN patients p ON br.patient_id = p.patient_id 
      ORDER BY br.request_date DESC LIMIT 5
    `);

    // Inventory by Group (for charts)
    const [groupStats] = await db.query(`
      SELECT blood_group, COALESCE(SUM(quantity), 0) as total 
      FROM blood_units 
      WHERE status = 'available' AND expiry_date > CURDATE()
      GROUP BY blood_group
    `);

    // Alerts (Expiring units)
    const [expiringSoon] = await db.query(`
      SELECT * FROM blood_units 
      WHERE status = 'available' 
      AND expiry_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 7 DAY)
    `);

    res.json({
      summary: {
        totalBlood: totalBlood[0].total || 0,
        lowStockCount: lowStock.length,
        activeRequests: activeRequests[0].total,
        totalDonors: totalDonors[0].total
      },
      lowStockDetails: lowStock,
      recentRequests,
      groupStats,
      expiringSoon
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
