"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddressValidation = void 0;
const zod_1 = require("zod");
const createAddressValidationSchema = zod_1.z.object({
    body: zod_1.z.object({
        label: zod_1.z.string().trim().min(1).max(40).default('Home'),
        fullName: zod_1.z.string().trim().min(2).max(100),
        phone: zod_1.z.string().trim().min(5).max(30),
        division: zod_1.z.string().trim().min(2).max(60),
        district: zod_1.z.string().trim().min(2).max(60),
        upazila: zod_1.z.string().trim().min(2).max(80),
        streetAddress: zod_1.z.string().trim().min(3).max(240),
        isDefault: zod_1.z.boolean().optional(),
    }),
});
const updateAddressValidationSchema = zod_1.z.object({
    body: createAddressValidationSchema.shape.body.partial(),
});
exports.AddressValidation = {
    createAddressValidationSchema,
    updateAddressValidationSchema,
};
