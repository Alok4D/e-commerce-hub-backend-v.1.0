"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductValidation = void 0;
const zod_1 = require("zod");
const homeSectionEnum = zod_1.z.enum([
    'deals',
    'latest',
    'top-rating',
    'best-selling',
    'laptops',
    'mobiles',
    'tv-theater',
    'hot-accessories',
]);
const createProductValidationSchema = zod_1.z.object({
    body: zod_1.z.object({
        sku: zod_1.z.string().trim().min(2).max(60),
        title: zod_1.z.string().trim().min(2).max(200),
        slug: zod_1.z.string().trim().min(2).max(220).optional(),
        category: zod_1.z.string().trim().min(1),
        subcategory: zod_1.z.string().trim().optional(),
        brand: zod_1.z.string().trim().min(1),
        sellerName: zod_1.z.string().trim().optional(),
        verifiedSeller: zod_1.z.boolean().optional(),
        regularPrice: zod_1.z.number().positive(),
        salePrice: zod_1.z.number().positive().optional().nullable(),
        priceRangeText: zod_1.z.string().trim().optional(),
        stock: zod_1.z.number().int().min(0).default(0),
        moq: zod_1.z.number().int().min(1).default(1),
        warranty: zod_1.z.string().trim().optional(),
        frontImage: zod_1.z.string().trim().min(1),
        backImage: zod_1.z.string().trim().optional(),
        images: zod_1.z.array(zod_1.z.string().trim()).optional(),
        description: zod_1.z.string().trim().optional(),
        specs: zod_1.z.array(zod_1.z.string().trim()).optional(),
        tags: zod_1.z.array(zod_1.z.string().trim()).optional(),
        colors: zod_1.z.array(zod_1.z.string().trim()).optional(),
        storageOptions: zod_1.z.array(zod_1.z.string().trim()).optional(),
        homeSections: zod_1.z.array(homeSectionEnum).optional(),
        dealEndsAt: zod_1.z.string().optional(),
        status: zod_1.z.enum(['published', 'draft']).optional(),
        isHot: zod_1.z.boolean().optional(),
    }),
});
const updateProductValidationSchema = zod_1.z.object({
    body: createProductValidationSchema.shape.body.partial(),
});
exports.ProductValidation = {
    createProductValidationSchema,
    updateProductValidationSchema,
};
