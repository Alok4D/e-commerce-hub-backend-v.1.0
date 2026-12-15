import { z } from 'zod';

const createStripeSessionSchema = z.object({
  body: z.object({
    customerName: z.string().trim().min(2, 'Customer name is required'),
    customerEmail: z.string().email('Valid billing email is required'),
    customerPhone: z.string().trim().min(5, 'Phone number is required'),
    shippingAddress: z.object({
      country: z.string().optional(),
      division: z.string().trim().min(1),
      district: z.string().trim().min(1),
      upazila: z.string().trim().min(1),
      streetAddress: z.string().trim().min(2),
      postcode: z.string().optional(),
    }),
    shippingMethod: z.string().optional(),
    couponCode: z.string().optional(),
    orderNotes: z.string().optional(),
    items: z
      .array(
        z.object({
          productId: z.string().min(1),
          qty: z.number().int().min(1).optional(),
          quantity: z.number().int().min(1).optional(),
        }),
      )
      .min(1, 'Cart must contain at least one item'),
  }),
});

const sessionIdSchema = z.object({
  body: z.object({
    sessionId: z.string().trim().min(5, 'Stripe sessionId is required'),
  }),
});

export const PaymentValidation = {
  createStripeSessionSchema,
  sessionIdSchema,
};
