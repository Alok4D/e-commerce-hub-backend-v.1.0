import { z } from 'zod';

const createBrandValidationSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(80),
    slug: z.string().trim().min(2).max(100).optional(),
    logo: z.string().trim().optional(),
    website: z.string().trim().optional(),
    isActive: z.boolean().optional(),
  }),
});

const updateBrandValidationSchema = z.object({
  body: createBrandValidationSchema.shape.body.partial(),
});

export const BrandValidation = {
  createBrandValidationSchema,
  updateBrandValidationSchema,
};
