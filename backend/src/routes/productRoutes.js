import { Router } from 'express';
import {
  getAll,
  getMine,
  getOne,
  create,
  update,
  remove,
} from '../controllers/productController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', getAll);
router.get('/mine', requireAuth('seller'), getMine);
router.post('/', requireAuth('seller'), create);
router.get('/:id', getOne);
router.patch('/:id', requireAuth('seller'), update);
router.delete('/:id', requireAuth('seller'), remove);

export default router;
