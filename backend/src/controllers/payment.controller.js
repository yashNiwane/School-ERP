import { pool } from '../db/index.js';

export const getPayments = async (req, res) => {
  try {
    let query;
    let params;

    if (req.user.role === 'company_admin') {
      query = `
        SELECT p.*, s.name as student_name, b.name as branch_name 
        FROM payments p
        JOIN students s ON p.student_id = s.id
        JOIN branches b ON p.branch_id = b.id
        WHERE b.company_admin_id = $1
        ORDER BY p.due_date DESC
      `;
      params = [req.user.id];
    } else if (req.user.role === 'branch_admin') {
      query = `
        SELECT p.*, s.name as student_name, b.name as branch_name 
        FROM payments p
        JOIN branch_users bu ON p.branch_id = bu.branch_id
        JOIN students s ON p.student_id = s.id
        JOIN branches b ON p.branch_id = b.id
        WHERE bu.user_id = $1
        ORDER BY p.due_date DESC
      `;
      params = [req.user.id];
    } else if (req.user.role === 'parent' || req.user.role === 'student') {
      query = `
        SELECT p.*, s.name as student_name, b.name as branch_name 
        FROM payments p
        JOIN students s ON p.student_id = s.id
        JOIN branches b ON p.branch_id = b.id
        WHERE s.parent_id = $1 OR s.user_id = $1
        ORDER BY p.due_date DESC
      `;
      params = [req.user.id];
    } else {
      return res.status(403).json({ message: 'Unauthorized access to payments' });
    }

    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching payments:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const createPayment = async (req, res) => {
  const { student_id, branch_id, amount, description, due_date } = req.body;

  if (!student_id || !branch_id || !amount || !due_date) {
    return res.status(400).json({ message: 'Missing required fields for payment generation' });
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO payments (student_id, branch_id, amount, description, status, due_date)
       VALUES ($1, $2, $3, $4, 'pending', $5) RETURNING *`,
      [student_id, branch_id, amount, description, due_date]
    );
    res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Error creating payment:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const markAsPaid = async (req, res) => {
  const { id } = req.params;

  try {
    const { rows } = await pool.query(
      `UPDATE payments SET status = 'paid', paid_date = CURRENT_DATE WHERE id = $1 RETURNING *`,
      [id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'Payment not found' });
    res.json(rows[0]);
  } catch (error) {
    console.error('Error updating payment:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
