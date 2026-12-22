import express from 'express';
import httpStatus from 'http-status';
import multer from 'multer';
import AppError from '../../errors/AppError';
import auth from '../../middlwares/auth';
import { USER_ROLE } from '../user/user.constant';
import { UploadControllers } from './upload.controller';

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max
  },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      cb(
        new AppError(
          httpStatus.BAD_REQUEST,
          'Only image files (JPG, PNG, WebP) are allowed!',
        ),
      );
      return;
    }
    cb(null, true);
  },
});

router.post(
  '/image',
  auth(USER_ROLE.user, USER_ROLE.vendor, USER_ROLE.admin),
  upload.single('image'),
  UploadControllers.uploadSingleImage,
);

router.post(
  '/images',
  auth(USER_ROLE.vendor, USER_ROLE.admin),
  upload.array('images', 8),
  UploadControllers.uploadMultipleImages,
);

export const UploadRoutes = router;
