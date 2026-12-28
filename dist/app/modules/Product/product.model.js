"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Product = void 0;
const mongoose_1 = require("mongoose");
const productSchema = new mongoose_1.Schema({
    sku: {
        type: String,
        required: [true, 'SKU is required'],
        unique: true,
        trim: true,
    },
    title: {
        type: String,
        required: [true, 'Product title is required'],
        trim: true,
    },
    slug: {
        type: String,
        required: [true, 'Product slug is required'],
        unique: true,
        lowercase: true,
        trim: true,
    },
    category: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Category',
        required: [true, 'Category is required'],
        index: true,
    },
    subcategory: {
        type: String,
        default: '',
        trim: true,
    },
    brand: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Brand',
        required: [true, 'Brand is required'],
        index: true,
    },
    vendor: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'VendorProfile',
        index: true,
    },
    ownerUser: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        index: true,
    },
    vendorSlug: {
        type: String,
        default: '',
        lowercase: true,
        trim: true,
        index: true,
    },
    sellerName: {
        type: String,
        default: 'Electro Official Store',
        trim: true,
    },
    verifiedSeller: {
        type: Boolean,
        default: true,
    },
    regularPrice: {
        type: Number,
        required: [true, 'Regular price is required'],
        min: 0,
    },
    salePrice: {
        type: Number,
        min: 0,
    },
    effectivePrice: {
        type: Number,
        required: true,
        min: 0,
        index: true,
    },
    priceRangeText: {
        type: String,
        default: '',
    },
    discountBadge: {
        type: String,
        default: '',
    },
    stock: {
        type: Number,
        required: true,
        min: 0,
        default: 0,
    },
    outOfStock: {
        type: Boolean,
        default: false,
    },
    moq: {
        type: Number,
        min: 1,
        default: 1,
        index: true,
    },
    warranty: {
        type: String,
        default: '1 Year Official',
        trim: true,
    },
    frontImage: {
        type: String,
        required: [true, 'Front image is required'],
    },
    backImage: {
        type: String,
        required: [true, 'Back image is required'],
    },
    images: {
        type: [String],
        default: [],
    },
    description: {
        type: String,
        default: '',
    },
    specs: {
        type: [String],
        default: [],
    },
    tags: {
        type: [String],
        default: [],
    },
    colors: {
        type: [String],
        default: [],
    },
    storageOptions: {
        type: [String],
        default: [],
    },
    homeSections: {
        type: [String],
        enum: [
            'deals',
            'latest',
            'top-rating',
            'best-selling',
            'laptops',
            'mobiles',
            'tv-theater',
            'hot-accessories',
            'elehaus-daily-deals',
            'elehaus-daily-audio',
            'elehaus-daily-gaming',
            'elehaus-daily-headphone',
            'elehaus-bestseller-audio',
            'elehaus-bestseller-gaming',
            'elehaus-bestseller-headphone',
        ],
        default: ['latest'],
    },
    sectionOrder: {
        type: mongoose_1.Schema.Types.Mixed,
        default: {},
    },
    badgeLabel: {
        type: String,
        default: '',
        trim: true,
    },
    dealEndsAt: {
        type: Date,
    },
    rating: {
        type: Number,
        default: 5,
        min: 0,
        max: 5,
    },
    reviewsCount: {
        type: Number,
        default: 0,
        min: 0,
    },
    popularity: {
        type: Number,
        default: 100,
    },
    status: {
        type: String,
        enum: ['published', 'pending_approval', 'rejected', 'draft'],
        default: 'published',
        index: true,
    },
    rejectionReason: {
        type: String,
        default: '',
    },
    isHot: {
        type: Boolean,
        default: false,
    },
    fbPostId: {
        type: String,
        default: '',
    },
    fbPostUrl: {
        type: String,
        default: '',
    },
    fbPostedAt: {
        type: Date,
    },
    fbLastCaption: {
        type: String,
        default: '',
    },
    isDeleted: {
        type: Boolean,
        default: false,
    },
}, { timestamps: true });
exports.Product = (0, mongoose_1.model)('Product', productSchema);
