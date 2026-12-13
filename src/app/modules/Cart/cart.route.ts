import express from 'express';
import { z } from 'zod';
import auth from '../../middlwares/auth';
import validateRequest from '../../middlwares/validateRequest';
import { USER_ROLE } from '../user/user.constant';
import { CartControllers } from './cart.controller';

const router = express.Router();

const upsertCartItemSchema = z.object({
  body: z.object({
    productId: z.string().trim().min(1),
    quantity: z.number().int().min(1).optional(),
    selectedColor: z.string().optional(),
    selectedStorage: z.string().optional(),
  }),
});

router.get(
  '/',
  auth(USER_ROLE.user, USER_ROLE.admin),
  CartControllers.getMyCart,
);

router.post(
  '/items',
  auth(USER_ROLE.user, USER_ROLE.admin),
  validateRequest(upsertCartItemSchema),
  CartControllers.upsertItem,
);

router.delete(
  '/items/:productId',
  auth(USER_ROLE.user, USER_ROLE.admin),
  CartControllers.removeItem,
);

router.delete(
  '/',
  auth(USER_ROLE.user, USER_ROLE.admin),
  CartControllers.clearCart,
);

export const CartRoutes = router;
