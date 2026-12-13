"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Coupon = void 0;
const mongoose_1 = require("mongoose");
const couponSchema = new mongoose_1.Schema({
    code: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        trim: true,
    },
    discountType: {
        type: String,
        enum: ['percentage', 'fixed'],
        default: 'percentage',
    },
    discountValue: {
        type: Number,
        required: true,
        min: 1,
    },
    minSpend: {
        type: Number,
        default: 0,
        min: 0,
    },
    applicableCategoryIds: {
        type: [{ type: mongoose_1.Schema.Types.ObjectId, ref: 'Category' }],
        default: [],
    },
    usageCount: {
        type: Number,
        default: 0,
        min: 0,
    },
    usageLimit: {
        type: Number,
        default: 100,
        min: 1,
    },
    expiresAt: {
        type: Date,
        required: true,
    },
    isActive: {
        type: Boolean,
        default: true,
    },
}, { timestamps: true });
exports.Coupon = (0, mongoose_1.model)('Coupon', couponSchema);
