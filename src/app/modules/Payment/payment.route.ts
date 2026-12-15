import express from 'express';
import validateRequest from '../../middlwares/validateRequest';
import { PaymentControllers } from './payment.controller';
import { PaymentValidation } from './payment.validation';

const router = express.Router();

router.post(
  '/stripe/create-checkout-session',
  validateRequest(PaymentValidation.createStripeSessionSchema),
  PaymentControllers.createStripeCheckoutSession,
);

router.post(
  '/stripe/verify-session',
  validateRequest(PaymentValidation.sessionIdSchema),
  PaymentControllers.verifyStripeSession,
);

router.post(
  '/stripe/cancel-session',
  validateRequest(PaymentValidation.sessionIdSchema),
  PaymentControllers.cancelStripeSession,
);

export const PaymentRoutes = router;
