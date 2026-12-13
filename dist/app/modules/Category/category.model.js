"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Category = void 0;
const mongoose_1 = require("mongoose");
const categorySchema = new mongoose_1.Schema({
    name: {
        type: String,
        required: [true, 'Category name is required'],
        trim: true,
    },
    slug: {
        type: String,
        required: [true, 'Category slug is required'],
        unique: true,
        lowercase: true,
        trim: true,
    },
    image: {
        type: String,
        default: '/images/shop/cat-accessories.jpg',
    },
    icon: {
        type: String,
        default: '',
    },
    subcategories: {
        type: [String],
        default: [],
    },
    featured: {
        type: Boolean,
        default: false,
    },
    showInHeader: {
        type: Boolean,
        default: true,
    },
    sortOrder: {
        type: Number,
        default: 0,
    },
    isDeleted: {
        type: Boolean,
        default: false,
    },
}, { timestamps: true });
exports.Category = (0, mongoose_1.model)('Category', categorySchema);
