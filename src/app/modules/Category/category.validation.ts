import { z } from 'zod';

const createCategoryValidationSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(100),
    slug: z.string().trim().min(2).max(120).optional(),
    image: z.string().trim().optional(),
    icon: z.string().trim().optional(),
    subcategories: z.array(z.string().trim()).optional(),
    featured: z.boolean().optional(),
    showInHeader: z.boolean().optional(),
    sortOrder: z.number().optional(),
  }),
});

const updateCategoryValidationSchema = z.object({
  body: createCategoryValidationSchema.shape.body.partial(),
});

export const CategoryValidation = {
  createCategoryValidationSchema,
  updateCategoryValidationSchema,
};
