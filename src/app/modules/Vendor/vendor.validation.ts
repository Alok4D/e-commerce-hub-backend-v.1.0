import { z } from 'zod';

const updateMyVendorProfileSchema = z.object({
  body: z.object({
    shopName: z.string().trim().min(2).max(100).optional(),
    shopLogo: z.string().trim().optional(),
    shopBanner: z.string().trim().optional(),
    description: z.string().trim().max(1500).optional(),
    businessPhone: z.string().trim().max(30).optional(),
    businessAddress: z.string().trim().max(300).optional(),
    payoutMethod: z.enum(['bKash', 'Nagad', 'Bank']).optional(),
    payoutAccount: z.string().trim().max(120).optional(),
  }),
});

const requestPayoutSchema = z.object({
  body: z.object({
    amount: z.number().min(10, 'Minimum payout withdrawal is $10.00'),
    payoutMethod: z.enum(['bKash', 'Nagad', 'Bank']).optional(),
    payoutAccount: z.string().trim().min(4).max(120).optional(),
  }),
});

const adminUpdateVendorStatusSchema = z.object({
  body: z.object({
    status: z.enum(['pending', 'approved', 'rejected', 'suspended']).optional(),
    rejectionReason: z.string().trim().max(400).optional(),
    verifiedBadge: z.boolean().optional(),
    commissionRate: z.number().min(0).max(50).optional(),
  }),
});

const adminProcessPayoutSchema = z.object({
  body: z.object({
    status: z.enum(['paid', 'rejected']),
    transactionRef: z.string().trim().max(120).optional(),
    adminNote: z.string().trim().max(400).optional(),
  }),
});

export const VendorValidation = {
  updateMyVendorProfileSchema,
  requestPayoutSchema,
  adminUpdateVendorStatusSchema,
  adminProcessPayoutSchema,
};
