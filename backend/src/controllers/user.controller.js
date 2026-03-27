import { pool } from '../db/index.js';
import bcrypt from 'bcrypt';

// Get staff/users based on role (excludes parents & students)
export const getUsers = async (req, res) => {
  try {
    let query;
    let params;

    if (req.user.role === 'company_admin') {
      query = `SELECT id, name, email, role, designation, created_at FROM users 
               WHERE id != $1 AND role IN ('company_admin','branch_admin','teacher') 
               ORDER BY created_at DESC`;
      params = [req.user.id];
    } else if (req.user.role === 'branch_admin') {
      query = `
        SELECT u.id, u.name, u.email, u.role, u.designation, u.created_at 
        FROM users u
        JOIN branch_users bu ON u.id = bu.user_id
        WHERE bu.branch_id IN (
          SELECT branch_id FROM branch_users WHERE user_id = $1
        ) AND u.id != $1
          AND u.role IN ('branch_admin','teacher')
        ORDER BY u.created_at DESC
      `;
      params = [req.user.id];
    } else {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const { rows } = await pool.query(query, params);

    if (req.user.role === 'company_admin') {
      const branchAdmins = rows.filter(r => r.role === 'branch_admin');
      if (branchAdmins.length > 0) {
        const adminIds = branchAdmins.map(a => a.id);
        const branchData = await pool.query(
          `SELECT bu.user_id, b.name as branch_name 
           FROM branch_users bu JOIN branches b ON b.id = bu.branch_id
           WHERE bu.user_id = ANY($1)`,
          [adminIds]
        );
        rows.forEach(row => {
          if (row.role === 'branch_admin') {
            const found = branchData.rows.find(b => b.user_id === row.id);
            row.branch_name = found ? found.branch_name : 'No Branch Assigned';
          }
        });
      }
    }

    res.json(rows);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get parent accounts with their linked students
export const getParents = async (req, res) => {
  try {
    let query;
    let params;

    if (req.user.role === 'company_admin') {
      query = `
        SELECT 
          u.id, u.name, u.email, u.created_at,
          COALESCE(
            json_agg(json_build_object('id', s.id, 'name', s.name, 'branch', b.name))
            FILTER (WHERE s.id IS NOT NULL), '[]'
          ) as children
        FROM users u
        LEFT JOIN students s ON s.parent_id = u.id
        LEFT JOIN branches b ON s.branch_id = b.id
        WHERE u.role = 'parent'
        GROUP BY u.id
        ORDER BY u.created_at DESC
      `;
      params = [];
    } else if (req.user.role === 'branch_admin') {
      query = `
        SELECT 
          u.id, u.name, u.email, u.created_at,
          COALESCE(
            json_agg(json_build_object('id', s.id, 'name', s.name, 'branch', b.name))
            FILTER (WHERE s.id IS NOT NULL), '[]'
          ) as children
        FROM users u
        JOIN branch_users bu ON bu.user_id = u.id
        LEFT JOIN students s ON s.parent_id = u.id
        LEFT JOIN branches b ON s.branch_id = b.id
        WHERE u.role = 'parent'
          AND bu.branch_id IN (SELECT branch_id FROM branch_users WHERE user_id = $1)
        GROUP BY u.id
        ORDER BY u.created_at DESC
      `;
      params = [req.user.id];
    } else {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching parents:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Add a staff/parent member
export const createUser = async (req, res) => {
  const { name, email, password, role, branch_id, designation } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  if (req.user.role === 'branch_admin' && !['teacher', 'parent'].includes(role)) {
    return res.status(403).json({ message: 'Branch admins can only create teachers or parents' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const hash = await bcrypt.hash(password, 10);
    const userRes = await client.query(
      'INSERT INTO users (name, email, password_hash, role, designation) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, role, designation, created_at',
      [name, email, hash, role, designation || null]
    );
    const newUser = userRes.rows[0];

    if (branch_id) {
      await client.query('INSERT INTO branch_users (branch_id, user_id) VALUES ($1, $2)', [branch_id, newUser.id]);
    } else if (req.user.role === 'branch_admin') {
      const adminBranch = await client.query('SELECT branch_id FROM branch_users WHERE user_id = $1 LIMIT 1', [req.user.id]);
      if (adminBranch.rows.length > 0) {
        await client.query('INSERT INTO branch_users (branch_id, user_id) VALUES ($1, $2)', [adminBranch.rows[0].branch_id, newUser.id]);
      }
    }

    await client.query('COMMIT');
    res.status(201).json(newUser);
  } catch (error) {
    await client.query('ROLLBACK');
    if (error.code === '23505') return res.status(400).json({ message: 'Email already exists' });
    console.error('Error creating user:', error);
    res.status(500).json({ message: 'Internal server error' });
  } finally {
    client.release();
  }
};

// Delete user
export const deleteUser = async (req, res) => {
  const { id } = req.params;
  try {
    if (id === req.user.id) return res.status(400).json({ message: 'Cannot delete yourself' });
    await pool.query('DELETE FROM users WHERE id = $1', [id]);
    res.json({ message: 'User deleted' });
  } catch (err) {
    console.error('Delete error', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};
