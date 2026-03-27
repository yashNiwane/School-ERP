import express from 'express';
import { getUsers, createUser, deleteUser, getParents } from '../controllers/user.controller.js';
import { verifyToken, requireRole } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.use(verifyToken);
router.use(requireRole(['company_admin', 'branch_admin'])); // Only admins can reach these routes

router.get('/', getUsers);
router.get('/parents', getParents);
router.post('/', createUser);
router.delete('/:id', deleteUser);

export default router;
