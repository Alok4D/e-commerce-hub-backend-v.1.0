"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentValidation = void 0;
const zod_1 = require("zod");
const createStripeSessionSchema = zod_1.z.object({
    body: zod_1.z.object({
        customerName: zod_1.z.string().trim().min(2, 'Customer name is required'),
        customerEmail: zod_1.z.string().email('Valid billing email is required'),
        customerPhone: zod_1.z.string().trim().min(5, 'Phone number is required'),
        shippingAddress: zod_1.z.object({
            country: zod_1.z.string().optional(),
            division: zod_1.z.string().trim().min(1),
            district: zod_1.z.string().trim().min(1),
            upazila: zod_1.z.string().trim().min(1),
            streetAddress: zod_1.z.string().trim().min(2),
            postcode: zod_1.z.string().optional(),
        }),
        shippingMethod: zod_1.z.string().optional(),
        couponCode: zod_1.z.string().optional(),
        orderNotes: zod_1.z.string().optional(),
        items: zod_1.z
            .array(zod_1.z.object({
            productId: zod_1.z.string().min(1),
            qty: zod_1.z.number().int().min(1).optional(),
            quantity: zod_1.z.number().int().min(1).optional(),
        }))
            .min(1, 'Cart must contain at least one item'),
    }),
});
const sessionIdSchema = zod_1.z.object({
    body: zod_1.z.object({
        sessionId: zod_1.z.string().trim().min(5, 'Stripe sessionId is required'),
    }),
});
exports.PaymentValidation = {
    createStripeSessionSchema,
    sessionIdSchema,
};
