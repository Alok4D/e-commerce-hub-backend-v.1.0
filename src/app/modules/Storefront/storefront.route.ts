import express from 'express';
import auth from '../../middlwares/auth';
import { USER_ROLE } from '../user/user.constant';
import { StorefrontControllers } from './storefront.controller';

const router = express.Router();

router.get('/home', StorefrontControllers.getHomeStorefrontData);

router.patch(
  '/banners/:id',
  auth(USER_ROLE.admin),
  StorefrontControllers.updateBanner,
);

export const StorefrontRoutes = router;
