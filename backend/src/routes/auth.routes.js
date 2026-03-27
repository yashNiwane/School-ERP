import express from 'express';
import { login, getProfile, updateProfile, changePassword, updateAvatar } from '../controllers/auth.controller.js';
import { verifyToken } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.post('/login', login);
router.get('/profile', verifyToken, getProfile);
router.put('/profile', verifyToken, updateProfile);
router.put('/password', verifyToken, changePassword);
router.put('/avatar', verifyToken, updateAvatar);

export default router;
