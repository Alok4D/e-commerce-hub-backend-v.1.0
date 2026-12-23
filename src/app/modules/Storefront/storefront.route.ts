import express from 'express';
import { z } from 'zod';
import auth from '../../middlwares/auth';
import validateRequest from '../../middlwares/validateRequest';
import { USER_ROLE } from '../user/user.constant';
import { StorefrontControllers } from './storefront.controller';

const router = express.Router();

const settingsSchema = z.object({
  body: z
    .object({
      heroVariant: z.enum(['home10', 'home6', 'home2', 'both']).optional(),
      productCardVariant: z.enum(['digic', 'elehaus']).optional(),
    })
    .refine((d) => Boolean(d.heroVariant || d.productCardVariant), {
      message: 'Provide heroVariant or productCardVariant to update.',
    }),
});

router.get('/home', StorefrontControllers.getHomeStorefrontData);

router.get(
  '/admin',
  auth(USER_ROLE.admin),
  StorefrontControllers.getAdminStorefrontData,
);

router.patch(
  '/settings',
  auth(USER_ROLE.admin),
  validateRequest(settingsSchema),
  StorefrontControllers.updateSettings,
);

router.post(
  '/banners',
  auth(USER_ROLE.admin),
  StorefrontControllers.createBanner,
);

router.patch(
  '/banners/:id',
  auth(USER_ROLE.admin),
  StorefrontControllers.updateBanner,
);

router.delete(
  '/banners/:id',
  auth(USER_ROLE.admin),
  StorefrontControllers.deleteBanner,
);

export const StorefrontRoutes = router;
