import { pool } from '../db/index.js';

export const getStudents = async (req, res) => {
  try {
    let query;
    let params;

    if (req.user.role === 'company_admin') {
      query = `
        SELECT s.*, b.name as branch_name, u.name as parent_name 
        FROM students s
        LEFT JOIN branches b ON s.branch_id = b.id
        LEFT JOIN users u ON s.parent_id = u.id
        WHERE b.company_admin_id = $1
        ORDER BY s.created_at DESC
      `;
      params = [req.user.id];
    } else if (['branch_admin', 'teacher'].includes(req.user.role)) {
      query = `
        SELECT s.*, b.name as branch_name, u.name as parent_name 
        FROM students s
        JOIN branch_users bu ON s.branch_id = bu.branch_id
        LEFT JOIN branches b ON s.branch_id = b.id
        LEFT JOIN users u ON s.parent_id = u.id
        WHERE bu.user_id = $1
        ORDER BY s.created_at DESC
      `;
      params = [req.user.id];
    } else {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const createStudent = async (req, res) => {
  const { name, branch_id, parent_id } = req.body;

  if (!name || !branch_id) {
    return res.status(400).json({ message: 'Student name and branch are required' });
  }

  try {
    const query = `
      INSERT INTO students (name, branch_id, parent_id) 
      VALUES ($1, $2, $3) 
      RETURNING *
    `;
    const { rows } = await pool.query(query, [name, branch_id, parent_id || null]);
    res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Error creating student:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const deleteStudent = async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM students WHERE id = $1', [id]);
    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    console.error('Error deleting student:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
