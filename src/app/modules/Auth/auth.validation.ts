import { z } from 'zod';

const emailField = z
  .string({ message: 'Email is required' })
  .trim()
  .email({ message: 'Please provide a valid email address' });

const passwordField = z
  .string({ message: 'Password is required' })
  .min(6, { message: 'Password must be at least 6 characters long' })
  .max(100, { message: 'Password cannot exceed 100 characters' });

const otpField = z
  .string({ message: 'OTP code is required' })
  .trim()
  .regex(/^\d{6}$/, { message: 'OTP must be a valid 6-digit numeric code' });

const registerValidationSchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(2).max(80).optional(),
      fullName: z.string().trim().min(2).max(80).optional(),
      email: emailField,
      password: passwordField,
    })
    .refine((data) => Boolean(data.name || data.fullName), {
      message: 'Full name is required',
      path: ['name'],
    }),
});

const vendorRegisterValidationSchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(2).max(80).optional(),
      fullName: z.string().trim().min(2).max(80).optional(),
      email: emailField,
      password: passwordField,
      shopName: z
        .string({ message: 'Shop name is required' })
        .trim()
        .min(2, { message: 'Shop name must be at least 2 characters' })
        .max(100),
      businessPhone: z.string().trim().max(30).optional(),
      businessAddress: z.string().trim().max(300).optional(),
      description: z.string().trim().max(1000).optional(),
    })
    .refine((data) => Boolean(data.name || data.fullName), {
      message: 'Owner full name is required',
      path: ['name'],
    }),
});

const loginValidationSchema = z.object({
  body: z.object({
    email: emailField,
    password: z
      .string({ message: 'Password is required' })
      .min(1, { message: 'Password is required' }),
  }),
});

const googleLoginValidationSchema = z.object({
  body: z.object({
    idToken: z
      .string({ message: 'Google idToken is required' })
      .min(10, { message: 'Invalid Google idToken' }),
  }),
});

const changePasswordValidationSchema = z.object({
  body: z.object({
    oldPassword: z
      .string({ message: 'Current password is required' })
      .min(1, { message: 'Current password is required' }),
    newPassword: passwordField,
  }),
});

const refreshTokenValidationSchema = z
  .object({
    cookies: z
      .object({
        refreshToken: z.string().optional(),
      })
      .optional(),
    body: z
      .object({
        refreshToken: z.string().optional(),
      })
      .optional(),
  })
  .refine(
    (data) => Boolean(data.cookies?.refreshToken || data.body?.refreshToken),
    {
      message: 'Refresh token is required!',
      path: ['cookies', 'refreshToken'],
    },
  );

const forgotPasswordValidationSchema = z.object({
  body: z.object({
    email: emailField,
  }),
});

const resendOtpValidationSchema = z.object({
  body: z.object({
    email: emailField,
  }),
});

const verifyOtpValidationSchema = z.object({
  body: z.object({
    email: emailField,
    otp: otpField,
  }),
});

const resetPasswordValidationSchema = z.object({
  body: z.object({
    email: emailField,
    otp: otpField,
    newPassword: passwordField,
  }),
});

export const AuthValidation = {
  registerValidationSchema,
  vendorRegisterValidationSchema,
  loginValidationSchema,
  googleLoginValidationSchema,
  changePasswordValidationSchema,
  refreshTokenValidationSchema,
  forgotPasswordValidationSchema,
  resendOtpValidationSchema,
  verifyOtpValidationSchema,
  resetPasswordValidationSchema,
};
