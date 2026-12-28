import express from 'express';
import { z } from 'zod';
import auth from '../../middlwares/auth';
import validateRequest from '../../middlwares/validateRequest';
import { USER_ROLE } from '../user/user.constant';
import { StorefrontControllers } from './storefront.controller';

const router = express.Router();

const footerSchema = z.object({
  newsletterTitle: z.string().trim().min(1).max(160).optional(),
  newsletterSubtitle: z.string().trim().min(1).max(240).optional(),
  appDesc: z.string().trim().min(1).max(240).optional(),
  contactEmail: z.string().trim().email().optional(),
  contactAddressLine1: z.string().trim().min(1).max(160).optional(),
  contactAddressLine2: z.string().trim().max(160).optional(),
  contactPhones: z.array(z.string().trim().min(1).max(40)).max(5).optional(),
  copyrightBrand: z.string().trim().min(1).max(60).optional(),
});

const settingsSchema = z.object({
  body: z
    .object({
      heroVariant: z.enum(['home10', 'home6', 'home2', 'both']).optional(),
      productCardVariant: z.enum(['digic', 'elehaus']).optional(),
      footer: footerSchema.optional(),
    })
    .refine(
      (d) => Boolean(d.heroVariant || d.productCardVariant || d.footer),
      {
        message: 'Provide heroVariant, productCardVariant, or footer to update.',
      },
    ),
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
