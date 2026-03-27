import { pool } from '../db/index.js';

export const getClassAttendance = async (req, res) => {
  const { class_id, date } = req.query;
  
  if (!class_id || !date) {
    return res.status(400).json({ message: 'Class ID and Date are required' });
  }

  try {
    // 1. Authorization check
    let queryArgs = [class_id, date];
    let extraCondition = '';

    if (req.user.role === 'teacher') {
      const check = await pool.query('SELECT 1 FROM class_teachers WHERE class_id = $1 AND teacher_id = $2', [class_id, req.user.id]);
      if (check.rows.length === 0) return res.status(403).json({ message: 'Not authorized for this class' });
    } else if (req.user.role === 'parent') {
      extraCondition = ' AND s.parent_id = $3';
      queryArgs.push(req.user.id);
    } else if (req.user.role === 'student') {
      extraCondition = ' AND s.user_id = $3';
      queryArgs.push(req.user.id);
    }

    // 2. Fetch all students in the class and their attendance status for that date
    // We use a LEFT JOIN so we return ALL enrolled students, even if they aren't marked yet
    const query = `
      SELECT 
        s.id as student_id, 
        s.name as student_name,
        a.status as attendance_status,
        a.id as attendance_id
      FROM class_students cs
      JOIN students s ON cs.student_id = s.id
      LEFT JOIN attendance a ON s.id = a.student_id AND a.class_id = $1 AND a.date = $2
      WHERE cs.class_id = $1 ${extraCondition}
      ORDER BY s.name ASC
    `;
    
    const { rows } = await pool.query(query, queryArgs);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching attendance:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const logAttendance = async (req, res) => {
  const { class_id, date, records } = req.body;
  // records: [{ student_id, status }]

  if (!class_id || !date || !Array.isArray(records)) {
    return res.status(400).json({ message: 'Invalid payload structured' });
  }

  const client = await pool.connect();

  try {
    // Verify branch from class
    const branchRes = await client.query('SELECT branch_id FROM classes WHERE id = $1', [class_id]);
    if (branchRes.rows.length === 0) throw new Error('Class not found');
    const branch_id = branchRes.rows[0].branch_id;

    await client.query('BEGIN');

    // Upsert logic for each record
    for (const record of records) {
      if (record.status) {
        await client.query(`
          INSERT INTO attendance (student_id, class_id, branch_id, date, status)
          VALUES ($1, $2, $3, $4, $5)
          ON CONFLICT (student_id, date, class_id) 
          DO UPDATE SET status = EXCLUDED.status, created_at = CURRENT_TIMESTAMP
        `, [record.student_id, class_id, branch_id, date, record.status]);
      }
    }

    await client.query('COMMIT');
    res.json({ message: 'Attendance recorded successfully' });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error logging attendance:', error);
    res.status(500).json({ message: 'Failed to record attendance' });
  } finally {
    client.release();
  }
};
