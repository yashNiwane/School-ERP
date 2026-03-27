import { pool } from '../db/index.js';

// Get all branches (Company Admin sees all their branches, Branch Admin sees their single branch)
export const getBranches = async (req, res) => {
  try {
    let query;
    let params;

    if (req.user.role === 'company_admin') {
      query = 'SELECT * FROM branches WHERE company_admin_id = $1 ORDER BY created_at DESC';
      params = [req.user.id];
    } else {
      // For branch admins, teachers, etc., they only see the branches they are linked to
      query = `
        SELECT b.* FROM branches b
        JOIN branch_users bu ON b.id = bu.branch_id
        WHERE bu.user_id = $1
      `;
      params = [req.user.id];
    }

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching branches:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Create a new branch (Only Company Admin)
export const createBranch = async (req, res) => {
  const { name, location } = req.body;

  if (!name) {
    return res.status(400).json({ message: 'Branch name is required' });
  }

  try {
    const query = `
      INSERT INTO branches (name, location, company_admin_id)
      VALUES ($1, $2, $3)
      RETURNING *;
    `;
    const result = await pool.query(query, [name, location, req.user.id]);
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating branch:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Update Branch
export const updateBranch = async (req, res) => {
  const { id } = req.params;
  const { name, location } = req.body;

  try {
    const query = `
      UPDATE branches 
      SET name = COALESCE($1, name), location = COALESCE($2, location)
      WHERE id = $3 AND company_admin_id = $4
      RETURNING *;
    `;
    const result = await pool.query(query, [name, location, id, req.user.id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Branch not found or unauthorized' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating branch:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Delete Branch
export const deleteBranch = async (req, res) => {
  const { id } = req.params;

  try {
    const query = 'DELETE FROM branches WHERE id = $1 AND company_admin_id = $2 RETURNING id';
    const result = await pool.query(query, [id, req.user.id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Branch not found or unauthorized' });
    }
    
    res.json({ message: 'Branch deleted successfully' });
  } catch (error) {
    console.error('Error deleting branch:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
