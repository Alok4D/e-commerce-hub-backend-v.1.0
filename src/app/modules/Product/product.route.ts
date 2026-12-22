import express from 'express';
import multer from 'multer';
import auth from '../../middlwares/auth';
import validateRequest from '../../middlwares/validateRequest';
import { USER_ROLE } from '../user/user.constant';
import { ProductControllers } from './product.controller';
import { ProductValidation } from './product.validation';

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

router.get('/', ProductControllers.getAllProducts);
router.get(
  '/vendor/my',
  auth(USER_ROLE.vendor),
  ProductControllers.getVendorProducts,
);
router.get(
  '/facebook/status',
  auth(USER_ROLE.admin),
  ProductControllers.getFacebookStatus,
);
router.post(
  '/ai-fb-caption',
  auth(USER_ROLE.admin),
  validateRequest(ProductValidation.generateFbCaptionValidationSchema),
  ProductControllers.generateFacebookCaption,
);
router.post(
  '/image-search',
  upload.single('image'),
  ProductControllers.imageSearch,
);
router.post(
  '/:id/facebook-post',
  auth(USER_ROLE.admin),
  validateRequest(ProductValidation.publishFbPostValidationSchema),
  ProductControllers.publishToFacebook,
);
router.patch(
  '/:id/approval',
  auth(USER_ROLE.admin),
  validateRequest(ProductValidation.approvalValidationSchema),
  ProductControllers.approveOrRejectProduct,
);
router.get('/:slug', ProductControllers.getProductBySlug);

router.post(
  '/',
  auth(USER_ROLE.vendor, USER_ROLE.admin),
  validateRequest(ProductValidation.createProductValidationSchema),
  ProductControllers.createProduct,
);

router.patch(
  '/:id',
  auth(USER_ROLE.vendor, USER_ROLE.admin),
  validateRequest(ProductValidation.updateProductValidationSchema),
  ProductControllers.updateProduct,
);

router.delete(
  '/:id',
  auth(USER_ROLE.vendor, USER_ROLE.admin),
  ProductControllers.deleteProduct,
);

export const ProductRoutes = router;
