"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserValidation = void 0;
const zod_1 = require("zod");
const user_constant_1 = require("./user.constant");
const updateProfileValidationSchema = zod_1.z.object({
    body: zod_1.z.object({
        name: zod_1.z
            .string()
            .trim()
            .min(2, { message: 'Name must be at least 2 characters' })
            .max(80, { message: 'Name cannot exceed 80 characters' })
            .optional(),
        phone: zod_1.z
            .string()
            .trim()
            .max(25, { message: 'Phone number cannot exceed 25 characters' })
            .optional(),
        avatar: zod_1.z
            .union([
            zod_1.z.string().url({ message: 'Avatar must be a valid URL' }),
            zod_1.z.literal(''),
        ])
            .optional(),
        gender: zod_1.z.enum(['Male', 'Female', 'Other']).optional(),
        dateOfBirth: zod_1.z.string().max(30).optional(),
    }),
});
const changeStatusValidationSchema = zod_1.z.object({
    body: zod_1.z.object({
        status: zod_1.z.enum([...user_constant_1.USER_STATUS]),
    }),
});
const changeRoleValidationSchema = zod_1.z.object({
    body: zod_1.z.object({
        role: zod_1.z.enum(['user', 'vendor', 'admin']),
    }),
});
exports.UserValidation = {
    updateProfileValidationSchema,
    changeStatusValidationSchema,
    changeRoleValidationSchema,
};
