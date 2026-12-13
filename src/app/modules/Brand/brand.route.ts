import express from 'express';
import auth from '../../middlwares/auth';
import validateRequest from '../../middlwares/validateRequest';
import { USER_ROLE } from '../user/user.constant';
import { BrandControllers } from './brand.controller';
import { BrandValidation } from './brand.validation';

const router = express.Router();

router.get('/', BrandControllers.getAllBrands);

router.post(
  '/',
  auth(USER_ROLE.admin),
  validateRequest(BrandValidation.createBrandValidationSchema),
  BrandControllers.createBrand,
);

router.patch(
  '/:id',
  auth(USER_ROLE.admin),
  validateRequest(BrandValidation.updateBrandValidationSchema),
  BrandControllers.updateBrand,
);

router.delete('/:id', auth(USER_ROLE.admin), BrandControllers.deleteBrand);

export const BrandRoutes = router;
