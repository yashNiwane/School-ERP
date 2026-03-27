import express from 'express';
import {
  createNotification, getMyNotifications,
  markAsRead, markAllRead,
  savePushSubscription, getVapidPublicKey
} from '../controllers/notification.controller.js';
import { verifyToken, requireRole } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Public (but token-protected)
router.use(verifyToken);
router.get('/vapid-public-key', getVapidPublicKey);
router.post('/subscribe', savePushSubscription);

// Notification CRUD
router.get('/', getMyNotifications);
router.post('/', requireRole(['company_admin', 'branch_admin', 'teacher']), createNotification);
router.put('/:id/read', markAsRead);
router.put('/read-all', markAllRead);

export default router;
