import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';
import { bad } from '../utils/ApiError.js';

const router = Router();

router.post(
  '/',
  requireAuth('any'),
  uploadImage.single('image'),
  (req, res, next) => {
    if (!req.file) {
      return next(bad('Please select an image file to upload.', 400));
    }
    return res.status(201).json({
      path: `/uploads/${req.file.filename}`,
    });
  }
);

export default router;
