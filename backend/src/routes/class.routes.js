import express from 'express';
import { getClasses, createClass, assignTeacher, assignStudent, deleteClass } from '../controllers/class.controller.js';
import { verifyToken, requireRole } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.use(verifyToken);

router.get('/', getClasses);
// Admins bypass normal staff-only restrictions
router.post('/', requireRole(['company_admin', 'branch_admin']), createClass);
router.post('/assign-teacher', requireRole(['company_admin', 'branch_admin']), assignTeacher);
router.post('/assign-student', requireRole(['company_admin', 'branch_admin', 'teacher']), assignStudent);
router.delete('/:id', requireRole(['company_admin', 'branch_admin']), deleteClass);

export default router;
