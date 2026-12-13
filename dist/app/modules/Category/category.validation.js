"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CategoryValidation = void 0;
const zod_1 = require("zod");
const createCategoryValidationSchema = zod_1.z.object({
    body: zod_1.z.object({
        name: zod_1.z.string().trim().min(2).max(100),
        slug: zod_1.z.string().trim().min(2).max(120).optional(),
        image: zod_1.z.string().trim().optional(),
        icon: zod_1.z.string().trim().optional(),
        subcategories: zod_1.z.array(zod_1.z.string().trim()).optional(),
        featured: zod_1.z.boolean().optional(),
        showInHeader: zod_1.z.boolean().optional(),
        sortOrder: zod_1.z.number().optional(),
    }),
});
const updateCategoryValidationSchema = zod_1.z.object({
    body: createCategoryValidationSchema.shape.body.partial(),
});
exports.CategoryValidation = {
    createCategoryValidationSchema,
    updateCategoryValidationSchema,
};
