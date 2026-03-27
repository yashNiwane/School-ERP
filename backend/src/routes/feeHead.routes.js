import express from 'express';
import { getFeeHeads, createFeeHead, deleteFeeHead, generateBulkInvoices } from '../controllers/feeHead.controller.js';
import { verifyToken, requireRole } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.use(verifyToken);
router.get('/', requireRole(['company_admin', 'branch_admin']), getFeeHeads);
router.post('/', requireRole(['company_admin', 'branch_admin']), createFeeHead);
router.delete('/:id', requireRole(['company_admin', 'branch_admin']), deleteFeeHead);
router.post('/generate-invoices', requireRole(['company_admin', 'branch_admin']), generateBulkInvoices);

export default router;
