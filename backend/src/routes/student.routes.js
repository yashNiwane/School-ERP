import express from 'express';
import { getStudents, createStudent, deleteStudent } from '../controllers/student.controller.js';
import { verifyToken, requireRole } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.use(verifyToken);

router.get('/', getStudents);
router.post('/', requireRole(['company_admin', 'branch_admin']), createStudent);
router.delete('/:id', requireRole(['company_admin', 'branch_admin']), deleteStudent);

export default router;
