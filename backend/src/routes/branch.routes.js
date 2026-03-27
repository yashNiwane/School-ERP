import express from 'express';
import { getBranches, createBranch, updateBranch, deleteBranch } from '../controllers/branch.controller.js';
import { verifyToken, requireRole } from '../middlewares/auth.middleware.js';

const router = express.Router();

// All branch routes require authentication
router.use(verifyToken);

// Operations accessible to all authenticated users (filtered by role internally)
router.get('/', getBranches);

// Operations strictly for Company Admin
router.post('/', requireRole(['company_admin']), createBranch);
router.put('/:id', requireRole(['company_admin']), updateBranch);
router.delete('/:id', requireRole(['company_admin']), deleteBranch);

export default router;
