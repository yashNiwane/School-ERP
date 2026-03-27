import express from 'express';
import { getClassAttendance, logAttendance } from '../controllers/attendance.controller.js';
import { verifyToken, requireRole } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.use(verifyToken);
// Admins and Teachers can read and write attendance
router.get('/', requireRole(['company_admin', 'branch_admin', 'teacher', 'parent', 'student']), getClassAttendance);
router.post('/', requireRole(['company_admin', 'branch_admin', 'teacher']), logAttendance);

export default router;
