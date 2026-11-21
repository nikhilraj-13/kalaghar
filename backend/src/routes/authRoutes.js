import { Router } from 'express';
import {
  register,
  login,
  switchRole,
  updateProfile,
} from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/role', requireAuth('any'), switchRole);
router.patch('/profile', requireAuth('any'), updateProfile);

export default router;
