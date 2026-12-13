"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BrandValidation = void 0;
const zod_1 = require("zod");
const createBrandValidationSchema = zod_1.z.object({
    body: zod_1.z.object({
        name: zod_1.z.string().trim().min(2).max(80),
        slug: zod_1.z.string().trim().min(2).max(100).optional(),
        logo: zod_1.z.string().trim().optional(),
        website: zod_1.z.string().trim().optional(),
        isActive: zod_1.z.boolean().optional(),
    }),
});
const updateBrandValidationSchema = zod_1.z.object({
    body: createBrandValidationSchema.shape.body.partial(),
});
exports.BrandValidation = {
    createBrandValidationSchema,
    updateBrandValidationSchema,
};
