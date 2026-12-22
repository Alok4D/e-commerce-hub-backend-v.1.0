import express from 'express';
import auth from '../../middlwares/auth';
import validateRequest from '../../middlwares/validateRequest';
import { USER_ROLE } from '../user/user.constant';
import { VendorControllers } from './vendor.controller';
import { VendorValidation } from './vendor.validation';

const router = express.Router();

// Public storefront route
router.get('/store/:slug', VendorControllers.getPublicStore);

// Vendor self-service routes
router.get(
  '/my/profile',
  auth(USER_ROLE.vendor),
  VendorControllers.getMyProfile,
);
router.patch(
  '/my/profile',
  auth(USER_ROLE.vendor),
  validateRequest(VendorValidation.updateMyVendorProfileSchema),
  VendorControllers.updateMyProfile,
);
router.get(
  '/my/analytics',
  auth(USER_ROLE.vendor),
  VendorControllers.getMyAnalytics,
);
router.get(
  '/my/payouts',
  auth(USER_ROLE.vendor),
  VendorControllers.getMyPayouts,
);
router.post(
  '/my/payouts/request',
  auth(USER_ROLE.vendor),
  validateRequest(VendorValidation.requestPayoutSchema),
  VendorControllers.requestPayout,
);

// Admin routes
router.get(
  '/payouts',
  auth(USER_ROLE.admin),
  VendorControllers.getAllPayoutsAdmin,
);
router.patch(
  '/payouts/:id',
  auth(USER_ROLE.admin),
  validateRequest(VendorValidation.adminProcessPayoutSchema),
  VendorControllers.adminProcessPayout,
);
router.get('/', auth(USER_ROLE.admin), VendorControllers.getAllVendorsAdmin);
router.patch(
  '/:id/status',
  auth(USER_ROLE.admin),
  validateRequest(VendorValidation.adminUpdateVendorStatusSchema),
  VendorControllers.adminUpdateVendor,
);

export const VendorRoutes = router;
