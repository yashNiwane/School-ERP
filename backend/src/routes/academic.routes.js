import express from 'express';
import { getRecords, addRecord } from '../controllers/academic.controller.js';
import { verifyToken, requireRole } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.use(verifyToken);
router.get('/', requireRole(['company_admin', 'branch_admin', 'teacher', 'parent', 'student']), getRecords);
router.post('/', requireRole(['company_admin', 'branch_admin', 'teacher']), addRecord);

export default router;
