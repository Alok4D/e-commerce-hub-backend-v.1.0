"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthValidation = void 0;
const zod_1 = require("zod");
const emailField = zod_1.z
    .string({ message: 'Email is required' })
    .trim()
    .email({ message: 'Please provide a valid email address' });
const passwordField = zod_1.z
    .string({ message: 'Password is required' })
    .min(6, { message: 'Password must be at least 6 characters long' })
    .max(100, { message: 'Password cannot exceed 100 characters' });
const otpField = zod_1.z
    .string({ message: 'OTP code is required' })
    .trim()
    .regex(/^\d{6}$/, { message: 'OTP must be a valid 6-digit numeric code' });
const registerValidationSchema = zod_1.z.object({
    body: zod_1.z
        .object({
        name: zod_1.z.string().trim().min(2).max(80).optional(),
        fullName: zod_1.z.string().trim().min(2).max(80).optional(),
        email: emailField,
        password: passwordField,
    })
        .refine((data) => Boolean(data.name || data.fullName), {
        message: 'Full name is required',
        path: ['name'],
    }),
});
const vendorRegisterValidationSchema = zod_1.z.object({
    body: zod_1.z
        .object({
        name: zod_1.z.string().trim().min(2).max(80).optional(),
        fullName: zod_1.z.string().trim().min(2).max(80).optional(),
        email: emailField,
        password: passwordField,
        shopName: zod_1.z
            .string({ message: 'Shop name is required' })
            .trim()
            .min(2, { message: 'Shop name must be at least 2 characters' })
            .max(100),
        businessPhone: zod_1.z.string().trim().max(30).optional(),
        businessAddress: zod_1.z.string().trim().max(300).optional(),
        description: zod_1.z.string().trim().max(1000).optional(),
    })
        .refine((data) => Boolean(data.name || data.fullName), {
        message: 'Owner full name is required',
        path: ['name'],
    }),
});
const loginValidationSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: emailField,
        password: zod_1.z
            .string({ message: 'Password is required' })
            .min(1, { message: 'Password is required' }),
    }),
});
const googleLoginValidationSchema = zod_1.z.object({
    body: zod_1.z.object({
        idToken: zod_1.z
            .string({ message: 'Google idToken is required' })
            .min(10, { message: 'Invalid Google idToken' }),
    }),
});
const changePasswordValidationSchema = zod_1.z.object({
    body: zod_1.z.object({
        oldPassword: zod_1.z
            .string({ message: 'Current password is required' })
            .min(1, { message: 'Current password is required' }),
        newPassword: passwordField,
    }),
});
const refreshTokenValidationSchema = zod_1.z
    .object({
    cookies: zod_1.z
        .object({
        refreshToken: zod_1.z.string().optional(),
    })
        .optional(),
    body: zod_1.z
        .object({
        refreshToken: zod_1.z.string().optional(),
    })
        .optional(),
})
    .refine((data) => { var _a, _b; return Boolean(((_a = data.cookies) === null || _a === void 0 ? void 0 : _a.refreshToken) || ((_b = data.body) === null || _b === void 0 ? void 0 : _b.refreshToken)); }, {
    message: 'Refresh token is required!',
    path: ['cookies', 'refreshToken'],
});
const forgotPasswordValidationSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: emailField,
    }),
});
const resendOtpValidationSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: emailField,
    }),
});
const verifyOtpValidationSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: emailField,
        otp: otpField,
    }),
});
const resetPasswordValidationSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: emailField,
        otp: otpField,
        newPassword: passwordField,
    }),
});
exports.AuthValidation = {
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
