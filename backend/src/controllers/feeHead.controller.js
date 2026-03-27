import { pool } from '../db/index.js';

// ─── Fee Heads CRUD ───────────────────────────────────────────

export const getFeeHeads = async (req, res) => {
  try {
    let query;
    let params;

    if (req.user.role === 'company_admin') {
      query = `
        SELECT f.*, b.name as branch_name
        FROM fee_heads f
        JOIN branches b ON f.branch_id = b.id
        WHERE b.company_admin_id = $1
        ORDER BY b.name, f.name
      `;
      params = [req.user.id];
    } else {
      query = `
        SELECT f.*, b.name as branch_name
        FROM fee_heads f
        JOIN branch_users bu ON f.branch_id = bu.branch_id
        JOIN branches b ON f.branch_id = b.id
        WHERE bu.user_id = $1
        ORDER BY f.name
      `;
      params = [req.user.id];
    }

    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching fee heads:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const createFeeHead = async (req, res) => {
  const { branch_id, name, amount, frequency, description } = req.body;

  if (!branch_id || !name || !amount || !frequency) {
    return res.status(400).json({ message: 'branch_id, name, amount, and frequency are required' });
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO fee_heads (branch_id, name, amount, frequency, description)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [branch_id, name, amount, frequency, description || null]
    );
    res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Error creating fee head:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteFeeHead = async (req, res) => {
  try {
    await pool.query('UPDATE fee_heads SET is_active = FALSE WHERE id = $1', [req.params.id]);
    res.json({ message: 'Fee head deactivated' });
  } catch (error) {
    console.error('Error deactivating fee head:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// ─── Bulk Invoice Generation ──────────────────────────────────

export const generateBulkInvoices = async (req, res) => {
  const { fee_head_id, due_date, student_ids } = req.body;
  // student_ids: optional array — if empty, targets ALL students in the fee head's branch

  if (!fee_head_id || !due_date) {
    return res.status(400).json({ message: 'fee_head_id and due_date are required' });
  }

  const client = await pool.connect();
  try {
    // Fetch fee head details
    const fhRes = await client.query('SELECT * FROM fee_heads WHERE id = $1', [fee_head_id]);
    if (fhRes.rows.length === 0) return res.status(404).json({ message: 'Fee head not found' });
    const feeHead = fhRes.rows[0];

    // Determine target students
    let targets;
    if (student_ids && student_ids.length > 0) {
      const { rows } = await client.query(
        'SELECT id FROM students WHERE id = ANY($1::uuid[]) AND branch_id = $2',
        [student_ids, feeHead.branch_id]
      );
      targets = rows;
    } else {
      const { rows } = await client.query(
        'SELECT id FROM students WHERE branch_id = $1',
        [feeHead.branch_id]
      );
      targets = rows;
    }

    if (targets.length === 0) {
      return res.status(400).json({ message: 'No students found for this branch' });
    }

    await client.query('BEGIN');

    const insertedIds = [];
    for (const student of targets) {
      const { rows } = await client.query(
        `INSERT INTO payments (student_id, branch_id, amount, description, status, due_date, fee_head_id)
         VALUES ($1, $2, $3, $4, 'pending', $5, $6)
         RETURNING id`,
        [student.id, feeHead.branch_id, feeHead.amount, feeHead.name, due_date, fee_head_id]
      );
      insertedIds.push(rows[0].id);
    }

    await client.query('COMMIT');
    res.status(201).json({ message: `Generated ${insertedIds.length} invoices`, count: insertedIds.length });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error generating invoices:', error);
    res.status(500).json({ message: 'Failed to generate invoices' });
  } finally {
    client.release();
  }
};
