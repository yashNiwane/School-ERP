import { pool } from '../db/index.js';

export const getRecords = async (req, res) => {
  try {
    let query;
    let params;

    if (req.user.role === 'company_admin') {
      query = `
        SELECT a.*, s.name as student_name, c.name as class_name, b.name as branch_name 
        FROM academic_records a
        JOIN students s ON a.student_id = s.id
        JOIN classes c ON a.class_id = c.id
        JOIN branches b ON a.branch_id = b.id
        WHERE b.company_admin_id = $1
        ORDER BY a.created_at DESC
      `;
      params = [req.user.id];
    } else if (req.user.role === 'branch_admin') {
      query = `
        SELECT a.*, s.name as student_name, c.name as class_name, b.name as branch_name 
        FROM academic_records a
        JOIN branch_users bu ON a.branch_id = bu.branch_id
        JOIN students s ON a.student_id = s.id
        JOIN classes c ON a.class_id = c.id
        JOIN branches b ON a.branch_id = b.id
        WHERE bu.user_id = $1
        ORDER BY a.created_at DESC
      `;
      params = [req.user.id];
    } else if (req.user.role === 'teacher') {
      query = `
        SELECT a.*, s.name as student_name, c.name as class_name, b.name as branch_name 
        FROM academic_records a
        JOIN class_teachers ct ON a.class_id = ct.class_id
        JOIN students s ON a.student_id = s.id
        JOIN classes c ON a.class_id = c.id
        JOIN branches b ON a.branch_id = b.id
        WHERE ct.teacher_id = $1
        ORDER BY a.created_at DESC
      `;
      params = [req.user.id];
    } else if (req.user.role === 'parent' || req.user.role === 'student') {
      query = `
        SELECT a.*, s.name as student_name, c.name as class_name, b.name as branch_name 
        FROM academic_records a
        JOIN students s ON a.student_id = s.id
        JOIN classes c ON a.class_id = c.id
        JOIN branches b ON a.branch_id = b.id
        WHERE s.parent_id = $1 OR s.user_id = $1
        ORDER BY a.created_at DESC
      `;
      params = [req.user.id];
    }

    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching academic records:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const addRecord = async (req, res) => {
  const { student_id, class_id, term, subject_name, grade_score, remarks } = req.body;

  if (!student_id || !class_id || !term || !subject_name || !grade_score) {
    return res.status(400).json({ message: 'Missing required grading fields' });
  }

  try {
    const branchRes = await pool.query('SELECT branch_id FROM classes WHERE id = $1', [class_id]);
    if (branchRes.rows.length === 0) return res.status(404).json({ message: 'Class not found' });
    const branch_id = branchRes.rows[0].branch_id;

    const { rows } = await pool.query(
      `INSERT INTO academic_records (student_id, class_id, branch_id, term, subject_name, grade_score, remarks)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [student_id, class_id, branch_id, term, subject_name, grade_score, remarks]
    );
    res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Error adding academic record:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
