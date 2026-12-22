"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VendorValidation = void 0;
const zod_1 = require("zod");
const updateMyVendorProfileSchema = zod_1.z.object({
    body: zod_1.z.object({
        shopName: zod_1.z.string().trim().min(2).max(100).optional(),
        shopLogo: zod_1.z.string().trim().optional(),
        shopBanner: zod_1.z.string().trim().optional(),
        description: zod_1.z.string().trim().max(1500).optional(),
        businessPhone: zod_1.z.string().trim().max(30).optional(),
        businessAddress: zod_1.z.string().trim().max(300).optional(),
        payoutMethod: zod_1.z.enum(['bKash', 'Nagad', 'Bank']).optional(),
        payoutAccount: zod_1.z.string().trim().max(120).optional(),
    }),
});
const requestPayoutSchema = zod_1.z.object({
    body: zod_1.z.object({
        amount: zod_1.z.number().min(10, 'Minimum payout withdrawal is $10.00'),
        payoutMethod: zod_1.z.enum(['bKash', 'Nagad', 'Bank']).optional(),
        payoutAccount: zod_1.z.string().trim().min(4).max(120).optional(),
    }),
});
const adminUpdateVendorStatusSchema = zod_1.z.object({
    body: zod_1.z.object({
        status: zod_1.z.enum(['pending', 'approved', 'rejected', 'suspended']).optional(),
        rejectionReason: zod_1.z.string().trim().max(400).optional(),
        verifiedBadge: zod_1.z.boolean().optional(),
        commissionRate: zod_1.z.number().min(0).max(50).optional(),
    }),
});
const adminProcessPayoutSchema = zod_1.z.object({
    body: zod_1.z.object({
        status: zod_1.z.enum(['paid', 'rejected']),
        transactionRef: zod_1.z.string().trim().max(120).optional(),
        adminNote: zod_1.z.string().trim().max(400).optional(),
    }),
});
exports.VendorValidation = {
    updateMyVendorProfileSchema,
    requestPayoutSchema,
    adminUpdateVendorStatusSchema,
    adminProcessPayoutSchema,
};
