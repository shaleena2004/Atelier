import multer from 'multer';
import path from 'path';
import { AppError } from '../utils/apiResponse.js';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

const storage = multer.memoryStorage();

const fileFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const validExt = ['.jpg', '.jpeg', '.png', '.webp', '.avif'].includes(ext);
  if (ALLOWED_MIME_TYPES.includes(file.mimetype) && validExt) {
    cb(null, true);
  } else {
    cb(new AppError('Only JPEG, PNG, WebP, and AVIF image files are allowed.', 400), false);
  }
};

export const uploadImages = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 8,
  },
});
