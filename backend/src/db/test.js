import { pool } from './index.js';

async function testConnection() {
  console.log("Testing PostgreSQL Connection...");
  console.log(`Host: ${process.env.DB_HOST}`);
  
  try {
    const res = await pool.query('SELECT NOW()');
    console.log("Connection SUCCESS! Database Time:", res.rows[0].now);
    process.exit(0);
  } catch (error) {
    console.error("Connection FAILED!");
    console.error("Error Code:", error.code);
    console.error("Error Message:", error.message);
    process.exit(1);
  }
}

testConnection();
