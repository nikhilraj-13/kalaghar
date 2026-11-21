import { Router } from 'express';
import { list, create, advanceStatus } from '../controllers/orderController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', requireAuth('any'), list);
router.post('/', requireAuth('buyer'), create);
router.patch('/:id', requireAuth('seller'), advanceStatus);

export default router;
