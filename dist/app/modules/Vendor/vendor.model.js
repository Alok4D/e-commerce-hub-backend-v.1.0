"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PayoutRequest = exports.VendorProfile = void 0;
const mongoose_1 = require("mongoose");
const vendorProfileSchema = new mongoose_1.Schema({
    user: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true,
        index: true,
    },
    shopName: { type: String, required: true, trim: true },
    shopSlug: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        index: true,
    },
    shopLogo: { type: String, default: '' },
    shopBanner: { type: String, default: '' },
    description: { type: String, default: '' },
    businessPhone: { type: String, default: '', trim: true },
    businessAddress: { type: String, default: '', trim: true },
    payoutMethod: {
        type: String,
        enum: ['bKash', 'Nagad', 'Bank'],
        default: 'bKash',
    },
    payoutAccount: { type: String, default: '', trim: true },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected', 'suspended'],
        default: 'pending',
        index: true,
    },
    rejectionReason: { type: String, default: '' },
    verifiedBadge: { type: Boolean, default: false },
    commissionRate: { type: Number, default: 10, min: 0, max: 50 },
    totalEarned: { type: Number, default: 0, min: 0 },
    totalWithdrawn: { type: Number, default: 0, min: 0 },
    pendingPayout: { type: Number, default: 0, min: 0 },
}, { timestamps: true });
const payoutRequestSchema = new mongoose_1.Schema({
    vendor: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'VendorProfile',
        required: true,
        index: true,
    },
    user: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    amount: { type: Number, required: true, min: 1 },
    payoutMethod: {
        type: String,
        enum: ['bKash', 'Nagad', 'Bank'],
        required: true,
    },
    payoutAccount: { type: String, required: true, trim: true },
    status: {
        type: String,
        enum: ['pending', 'paid', 'rejected'],
        default: 'pending',
        index: true,
    },
    transactionRef: { type: String, default: '', trim: true },
    adminNote: { type: String, default: '', trim: true },
    processedAt: { type: Date },
}, { timestamps: true });
exports.VendorProfile = (0, mongoose_1.model)('VendorProfile', vendorProfileSchema);
exports.PayoutRequest = (0, mongoose_1.model)('PayoutRequest', payoutRequestSchema);
