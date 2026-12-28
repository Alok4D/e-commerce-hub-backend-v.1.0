import { z } from 'zod';

const homeSectionEnum = z.enum([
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

const createProductValidationSchema = z.object({
  body: z.object({
    sku: z.string().trim().min(2).max(60),
    title: z.string().trim().min(2).max(200),
    slug: z.string().trim().min(2).max(220).optional(),
    category: z.string().trim().min(1),
    subcategory: z.string().trim().optional(),
    brand: z.string().trim().min(1),
    sellerName: z.string().trim().optional(),
    verifiedSeller: z.boolean().optional(),
    regularPrice: z.number().positive(),
    salePrice: z.number().positive().optional().nullable(),
    priceRangeText: z.string().trim().optional(),
    stock: z.number().int().min(0).default(0),
    moq: z.number().int().min(1).default(1),
    warranty: z.string().trim().optional(),
    frontImage: z.string().trim().min(1),
    backImage: z.string().trim().optional(),
    images: z.array(z.string().trim()).optional(),
    description: z.string().trim().optional(),
    specs: z.array(z.string().trim()).optional(),
    tags: z.array(z.string().trim()).optional(),
    colors: z.array(z.string().trim()).optional(),
    storageOptions: z.array(z.string().trim()).optional(),
    homeSections: z.array(homeSectionEnum).optional(),
    sectionOrder: z.record(z.string(), z.number()).optional(),
    badgeLabel: z.string().trim().max(30).optional(),
    dealEndsAt: z.string().optional(),
    status: z
      .enum(['published', 'pending_approval', 'rejected', 'draft'])
      .optional(),
    rejectionReason: z.string().trim().max(400).optional(),
    isHot: z.boolean().optional(),
  }),
});

const updateProductValidationSchema = z.object({
  body: createProductValidationSchema.shape.body.partial(),
});

const generateFbCaptionValidationSchema = z.object({
  body: z.object({
    title: z.string().trim().min(1),
    regularPrice: z.number().nonnegative().default(0),
    salePrice: z.number().nonnegative().optional().nullable(),
    categoryName: z.string().trim().optional(),
    brandName: z.string().trim().optional(),
    warranty: z.string().trim().optional(),
    moq: z.number().int().min(1).optional(),
    description: z.string().trim().optional(),
    specs: z.array(z.string().trim()).optional(),
    tags: z.array(z.string().trim()).optional(),
    slug: z.string().trim().optional(),
    language: z.enum(['banglish', 'bn', 'en']).optional(),
  }),
});

const publishFbPostValidationSchema = z.object({
  body: z.object({
    caption: z.string().trim().optional(),
    language: z.enum(['banglish', 'bn', 'en']).optional(),
  }),
});

const approvalValidationSchema = z.object({
  body: z.object({
    status: z.enum(['published', 'rejected']),
    rejectionReason: z.string().trim().max(400).optional(),
  }),
});

export const ProductValidation = {
  createProductValidationSchema,
  updateProductValidationSchema,
  generateFbCaptionValidationSchema,
  publishFbPostValidationSchema,
  approvalValidationSchema,
};
