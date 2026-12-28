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
    'elehaus-daily-deals',
    'elehaus-daily-audio',
    'elehaus-daily-gaming',
    'elehaus-daily-headphone',
    'elehaus-bestseller-audio',
    'elehaus-bestseller-gaming',
    'elehaus-bestseller-headphone',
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
        sectionOrder: zod_1.z.record(zod_1.z.string(), zod_1.z.number()).optional(),
        badgeLabel: zod_1.z.string().trim().max(30).optional(),
        dealEndsAt: zod_1.z.string().optional(),
        status: zod_1.z
            .enum(['published', 'pending_approval', 'rejected', 'draft'])
            .optional(),
        rejectionReason: zod_1.z.string().trim().max(400).optional(),
        isHot: zod_1.z.boolean().optional(),
    }),
});
const updateProductValidationSchema = zod_1.z.object({
    body: createProductValidationSchema.shape.body.partial(),
});
const generateFbCaptionValidationSchema = zod_1.z.object({
    body: zod_1.z.object({
        title: zod_1.z.string().trim().min(1),
        regularPrice: zod_1.z.number().nonnegative().default(0),
        salePrice: zod_1.z.number().nonnegative().optional().nullable(),
        categoryName: zod_1.z.string().trim().optional(),
        brandName: zod_1.z.string().trim().optional(),
        warranty: zod_1.z.string().trim().optional(),
        moq: zod_1.z.number().int().min(1).optional(),
        description: zod_1.z.string().trim().optional(),
        specs: zod_1.z.array(zod_1.z.string().trim()).optional(),
        tags: zod_1.z.array(zod_1.z.string().trim()).optional(),
        slug: zod_1.z.string().trim().optional(),
        language: zod_1.z.enum(['banglish', 'bn', 'en']).optional(),
    }),
});
const publishFbPostValidationSchema = zod_1.z.object({
    body: zod_1.z.object({
        caption: zod_1.z.string().trim().optional(),
        language: zod_1.z.enum(['banglish', 'bn', 'en']).optional(),
    }),
});
const approvalValidationSchema = zod_1.z.object({
    body: zod_1.z.object({
        status: zod_1.z.enum(['published', 'rejected']),
        rejectionReason: zod_1.z.string().trim().max(400).optional(),
    }),
});
exports.ProductValidation = {
    createProductValidationSchema,
    updateProductValidationSchema,
    generateFbCaptionValidationSchema,
    publishFbPostValidationSchema,
    approvalValidationSchema,
};
