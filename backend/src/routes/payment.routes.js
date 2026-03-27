import express from 'express';
import { getPayments, createPayment, markAsPaid } from '../controllers/payment.controller.js';
import { verifyToken, requireRole } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.use(verifyToken);
router.get('/', requireRole(['company_admin', 'branch_admin', 'parent', 'student']), getPayments);
router.post('/', requireRole(['company_admin', 'branch_admin']), createPayment);
router.put('/:id/pay', requireRole(['company_admin', 'branch_admin']), markAsPaid);

export default router;
