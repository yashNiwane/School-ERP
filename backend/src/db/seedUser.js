import { pool } from './index.js';

async function seedUser() {
  try {
    const query = `
      INSERT INTO users (name, email, password_hash, role)
      VALUES (
        'System Admin', 
        'admin@company.com', 
        '$2b$10$QeoZPNndk1B20SFw9.hdDuxgttwAL.tFJkxkRm2Np3PCjzb0dU88K', 
        'company_admin'
      )
      ON CONFLICT (email) DO NOTHING;
    `;
    await pool.query(query);
    console.log('Default company_admin user seeded successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Error seeding user:', err);
    process.exit(1);
  }
}

seedUser();
