"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Brand = void 0;
const mongoose_1 = require("mongoose");
const brandSchema = new mongoose_1.Schema({
    name: {
        type: String,
        required: [true, 'Brand name is required'],
        trim: true,
    },
    slug: {
        type: String,
        required: [true, 'Brand slug is required'],
        unique: true,
        lowercase: true,
        trim: true,
    },
    logo: {
        type: String,
        default: '/images/digic-brands/brand-dell.png',
    },
    website: {
        type: String,
        default: '',
    },
    brandGroup: {
        type: String,
        enum: ['digic', 'elehaus', 'both'],
        default: 'digic',
        index: true,
    },
    sortOrder: {
        type: Number,
        default: 0,
    },
    isActive: {
        type: Boolean,
        default: true,
    },
    isDeleted: {
        type: Boolean,
        default: false,
    },
}, { timestamps: true });
exports.Brand = (0, mongoose_1.model)('Brand', brandSchema);
