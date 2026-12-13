import { z } from 'zod';

const createAddressValidationSchema = z.object({
  body: z.object({
    label: z.string().trim().min(1).max(40).default('Home'),
    fullName: z.string().trim().min(2).max(100),
    phone: z.string().trim().min(5).max(30),
    division: z.string().trim().min(2).max(60),
    district: z.string().trim().min(2).max(60),
    upazila: z.string().trim().min(2).max(80),
    streetAddress: z.string().trim().min(3).max(240),
    isDefault: z.boolean().optional(),
  }),
});

const updateAddressValidationSchema = z.object({
  body: createAddressValidationSchema.shape.body.partial(),
});

export const AddressValidation = {
  createAddressValidationSchema,
  updateAddressValidationSchema,
};
