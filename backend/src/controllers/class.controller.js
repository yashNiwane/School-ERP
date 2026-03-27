import { pool } from '../db/index.js';

export const getClasses = async (req, res) => {
  try {
    let query;
    let params;

    if (req.user.role === 'company_admin') {
      query = `
        SELECT c.*, b.name as branch_name 
        FROM classes c
        JOIN branches b ON c.branch_id = b.id
        WHERE b.company_admin_id = $1
        ORDER BY c.name
      `;
      params = [req.user.id];
    } else if (req.user.role === 'branch_admin') {
      query = `
        SELECT c.*, b.name as branch_name 
        FROM classes c
        JOIN branch_users bu ON c.branch_id = bu.branch_id
        JOIN branches b ON c.branch_id = b.id
        WHERE bu.user_id = $1
        ORDER BY c.name
      `;
      params = [req.user.id];
    } else if (req.user.role === 'teacher') {
      query = `
        SELECT c.*, b.name as branch_name
        FROM classes c
        JOIN class_teachers ct ON c.id = ct.class_id
        JOIN branches b ON c.branch_id = b.id
        WHERE ct.teacher_id = $1
        ORDER BY c.name
      `;
      params = [req.user.id];
    } else {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching classes:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const createClass = async (req, res) => {
  const { name, branch_id } = req.body;
  
  if (!name || !branch_id) {
    return res.status(400).json({ message: 'Name and Branch are required' });
  }

  try {
    const { rows } = await pool.query(
      'INSERT INTO classes (name, branch_id) VALUES ($1, $2) RETURNING *',
      [name, branch_id]
    );
    res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Error creating class:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const assignTeacher = async (req, res) => {
  const { class_id, teacher_id } = req.body;
  try {
    await pool.query(
      'INSERT INTO class_teachers (class_id, teacher_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [class_id, teacher_id]
    );
    res.json({ message: 'Teacher assigned successfully' });
  } catch (error) {
    console.error('Error assigning teacher:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const assignStudent = async (req, res) => {
  const { class_id, student_id } = req.body;
  try {
    await pool.query(
      'INSERT INTO class_students (class_id, student_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [class_id, student_id]
    );
    res.json({ message: 'Student assigned successfully' });
  } catch (error) {
    console.error('Error assigning student:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteClass = async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM classes WHERE id = $1', [id]);
    res.json({ message: 'Class deleted successfully' });
  } catch (error) {
    console.error('Error deleting class:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
