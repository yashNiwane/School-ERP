import { pool } from '../db/index.js';

export const getDashboardStats = async (req, res) => {
  try {
    let studentCount = 0;
    let branchCount = 0;
    let staffCount = 0;
    let revenue = 0;

    const role = req.user.role;
    const userId = req.user.id;

    if (role === 'company_admin') {
      const s = await pool.query('SELECT COUNT(*) FROM students s JOIN branches b ON s.branch_id = b.id WHERE b.company_admin_id = $1', [userId]);
      studentCount = s.rows[0].count;

      const b = await pool.query('SELECT COUNT(*) FROM branches WHERE company_admin_id = $1', [userId]);
      branchCount = b.rows[0].count;

      const st = await pool.query("SELECT COUNT(*) FROM users WHERE id != $1 AND role IN ('branch_admin', 'teacher')", [userId]);
      staffCount = st.rows[0].count; 

      const r = await pool.query("SELECT COALESCE(SUM(amount), 0) as total FROM payments p JOIN branches b ON p.branch_id = b.id WHERE b.company_admin_id = $1 AND status = 'paid'", [userId]);
      revenue = r.rows[0].total;

    } else if (['branch_admin', 'teacher'].includes(role)) {
      const s = await pool.query('SELECT COUNT(*) FROM students s JOIN branch_users bu ON s.branch_id = bu.branch_id WHERE bu.user_id = $1', [userId]);
      studentCount = s.rows[0].count;

      const b = await pool.query('SELECT COUNT(*) FROM branch_users WHERE user_id = $1', [userId]);
      branchCount = b.rows[0].count;

      const st = await pool.query("SELECT COUNT(*) FROM users u JOIN branch_users bu ON u.id = bu.user_id WHERE bu.branch_id IN (SELECT branch_id FROM branch_users WHERE user_id = $1) AND u.role IN ('teacher')", [userId]);
      staffCount = st.rows[0].count;

      const r = await pool.query("SELECT COALESCE(SUM(amount), 0) as total FROM payments p JOIN branch_users bu ON p.branch_id = bu.branch_id WHERE bu.user_id = $1 AND status = 'paid'", [userId]);
      revenue = r.rows[0].total;
    }

    res.json({
      students: parseInt(studentCount, 10),
      branches: parseInt(branchCount, 10),
      staff: parseInt(staffCount, 10),
      revenue: parseFloat(revenue)
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
