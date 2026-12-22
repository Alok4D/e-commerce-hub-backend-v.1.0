import { z } from 'zod';
import { USER_STATUS } from './user.constant';

const updateProfileValidationSchema = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .min(2, { message: 'Name must be at least 2 characters' })
      .max(80, { message: 'Name cannot exceed 80 characters' })
      .optional(),
    phone: z
      .string()
      .trim()
      .max(25, { message: 'Phone number cannot exceed 25 characters' })
      .optional(),
    avatar: z
      .union([
        z.string().url({ message: 'Avatar must be a valid URL' }),
        z.literal(''),
      ])
      .optional(),
    gender: z.enum(['Male', 'Female', 'Other']).optional(),
    dateOfBirth: z.string().max(30).optional(),
  }),
});

const changeStatusValidationSchema = z.object({
  body: z.object({
    status: z.enum([...USER_STATUS] as [string, ...string[]]),
  }),
});

const changeRoleValidationSchema = z.object({
  body: z.object({
    role: z.enum(['user', 'vendor', 'admin']),
  }),
});

export const UserValidation = {
  updateProfileValidationSchema,
  changeStatusValidationSchema,
  changeRoleValidationSchema,
};
