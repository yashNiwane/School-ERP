import express from 'express';
import { getTimetable, createSlot, deleteSlot } from '../controllers/timetable.controller.js';
import { verifyToken, requireRole } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.use(verifyToken);
router.get('/', requireRole(['company_admin', 'branch_admin', 'teacher', 'parent', 'student']), getTimetable);
router.post('/', requireRole(['company_admin', 'branch_admin']), createSlot);
router.delete('/:id', requireRole(['company_admin', 'branch_admin']), deleteSlot);

export default router;
