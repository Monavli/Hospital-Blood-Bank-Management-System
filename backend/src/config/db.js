const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Test connection
const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('✅ MySQL Database connected successfully to bbms_db');
    connection.release();
  } catch (err) {
    console.error('❌ DATABASE ERROR:', err.message);
    if (err.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('👉 Hint: Your MySQL password in backend/.env is likely wrong.');
    } else if (err.code === 'ECONNREFUSED') {
      console.error('👉 Hint: MySQL Server is not running. Please start MySQL Service.');
    }
  }
};

testConnection();

module.exports = pool;
