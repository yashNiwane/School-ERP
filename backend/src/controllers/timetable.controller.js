import { pool } from '../db/index.js';

export const getTimetable = async (req, res) => {
  const { class_id } = req.query;

  try {
    let query;
    let params;

    // Build base query with optional class_id filter
    const classFilter = class_id ? 'AND t.class_id = $2' : '';

    if (req.user.role === 'company_admin') {
      query = `
        SELECT t.*, c.name as class_name, b.name as branch_name,
               u.name as teacher_name, u.designation as teacher_designation
        FROM timetable_slots t
        JOIN classes c ON t.class_id = c.id
        JOIN branches b ON t.branch_id = b.id
        LEFT JOIN users u ON t.teacher_id = u.id
        WHERE b.company_admin_id = $1 ${classFilter}
        ORDER BY CASE t.day_of_week
          WHEN 'Monday' THEN 1 WHEN 'Tuesday' THEN 2 WHEN 'Wednesday' THEN 3
          WHEN 'Thursday' THEN 4 WHEN 'Friday' THEN 5 WHEN 'Saturday' THEN 6 WHEN 'Sunday' THEN 7
        END, t.start_time
      `;
      params = class_id ? [req.user.id, class_id] : [req.user.id];

    } else if (req.user.role === 'branch_admin') {
      query = `
        SELECT t.*, c.name as class_name, b.name as branch_name,
               u.name as teacher_name, u.designation as teacher_designation
        FROM timetable_slots t
        JOIN branch_users bu ON t.branch_id = bu.branch_id
        JOIN classes c ON t.class_id = c.id
        JOIN branches b ON t.branch_id = b.id
        LEFT JOIN users u ON t.teacher_id = u.id
        WHERE bu.user_id = $1 ${classFilter}
        ORDER BY CASE t.day_of_week
          WHEN 'Monday' THEN 1 WHEN 'Tuesday' THEN 2 WHEN 'Wednesday' THEN 3
          WHEN 'Thursday' THEN 4 WHEN 'Friday' THEN 5 WHEN 'Saturday' THEN 6 WHEN 'Sunday' THEN 7
        END, t.start_time
      `;
      params = class_id ? [req.user.id, class_id] : [req.user.id];

    } else if (req.user.role === 'teacher') {
      query = `
        SELECT t.*, c.name as class_name, b.name as branch_name,
               u.name as teacher_name, u.designation as teacher_designation
        FROM timetable_slots t
        JOIN classes c ON t.class_id = c.id
        JOIN branches b ON t.branch_id = b.id
        LEFT JOIN users u ON t.teacher_id = u.id
        WHERE t.teacher_id = $1 ${classFilter}
        ORDER BY CASE t.day_of_week
          WHEN 'Monday' THEN 1 WHEN 'Tuesday' THEN 2 WHEN 'Wednesday' THEN 3
          WHEN 'Thursday' THEN 4 WHEN 'Friday' THEN 5 WHEN 'Saturday' THEN 6 WHEN 'Sunday' THEN 7
        END, t.start_time
      `;
      params = class_id ? [req.user.id, class_id] : [req.user.id];

    } else if (req.user.role === 'parent' || req.user.role === 'student') {
      // Get classes that the user's linked students are enrolled in
      query = `
        SELECT DISTINCT t.*, c.name as class_name, b.name as branch_name,
               u.name as teacher_name, u.designation as teacher_designation
        FROM timetable_slots t
        JOIN classes c ON t.class_id = c.id
        JOIN branches b ON t.branch_id = b.id
        LEFT JOIN users u ON t.teacher_id = u.id
        JOIN class_students cs ON t.class_id = cs.class_id
        JOIN students s ON cs.student_id = s.id
        WHERE (s.parent_id = $1 OR s.user_id = $1)
        ${class_id ? 'AND t.class_id = $2' : ''}
        ORDER BY CASE t.day_of_week
          WHEN 'Monday' THEN 1 WHEN 'Tuesday' THEN 2 WHEN 'Wednesday' THEN 3
          WHEN 'Thursday' THEN 4 WHEN 'Friday' THEN 5 WHEN 'Saturday' THEN 6 WHEN 'Sunday' THEN 7
        END, t.start_time
      `;
      params = class_id ? [req.user.id, class_id] : [req.user.id];
    } else {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching timetable:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const createSlot = async (req, res) => {
  const { class_id, day_of_week, start_time, end_time, subject_name, teacher_id, room } = req.body;

  if (!class_id || !day_of_week || !start_time || !end_time || !subject_name) {
    return res.status(400).json({ message: 'Missing required timetable fields' });
  }

  try {
    const branchRes = await pool.query('SELECT branch_id FROM classes WHERE id = $1', [class_id]);
    if (branchRes.rows.length === 0) return res.status(404).json({ message: 'Class not found' });
    const branch_id = branchRes.rows[0].branch_id;

    const { rows } = await pool.query(
      `INSERT INTO timetable_slots (class_id, branch_id, day_of_week, start_time, end_time, subject_name, teacher_id, room)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [class_id, branch_id, day_of_week, start_time, end_time, subject_name, teacher_id || null, room || null]
    );
    res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Error creating timetable slot:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const deleteSlot = async (req, res) => {
  try {
    await pool.query('DELETE FROM timetable_slots WHERE id = $1', [req.params.id]);
    res.json({ message: 'Slot removed' });
  } catch (error) {
    console.error('Error deleting slot:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
