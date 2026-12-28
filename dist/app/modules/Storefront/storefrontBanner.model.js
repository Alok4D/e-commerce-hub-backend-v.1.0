"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StorefrontBanner = void 0;
const mongoose_1 = require("mongoose");
const storefrontBannerSchema = new mongoose_1.Schema({
    key: { type: String, required: true, unique: true, trim: true },
    slot: {
        type: String,
        enum: [
            'hero',
            'dual',
            'super-value',
            'showcase',
            'qled',
            'home2-hero',
            'home6-hero',
            'home6-spotlight',
            'home6-bento',
            'elehaus-promo-3',
            'elehaus-promo-2',
        ],
        required: true,
    },
    title: { type: String, required: true },
    subtitle: { type: String, default: '' },
    accentWord: { type: String, default: '' },
    accentColor: { type: String, default: '' },
    ctaLabel: { type: String, default: 'Shop Now' },
    ctaHref: { type: String, default: '/shop' },
    image: { type: String, required: true },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
}, { timestamps: true });
exports.StorefrontBanner = (0, mongoose_1.model)('StorefrontBanner', storefrontBannerSchema);
