"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StorefrontSetting = void 0;
const mongoose_1 = require("mongoose");
const storefrontSettingSchema = new mongoose_1.Schema({
    key: { type: String, required: true, unique: true, default: 'default' },
    heroVariant: {
        type: String,
        enum: ['home10', 'home6', 'home2', 'both'],
        default: 'home2',
    },
    productCardVariant: {
        type: String,
        enum: ['digic', 'elehaus'],
        default: 'elehaus',
    },
    footer: {
        newsletterTitle: {
            type: String,
            default: 'Join our newsletter & 10% Off',
        },
        newsletterSubtitle: {
            type: String,
            default: 'Sign up for our newsletter to get up-to-date from us',
        },
        appDesc: {
            type: String,
            default: 'Elehaus App is now available on App Store & Google Play. Get it now.',
        },
        contactEmail: { type: String, default: 'demo@example.com' },
        contactAddressLine1: {
            type: String,
            default: 'Your address goes here.',
        },
        contactAddressLine2: { type: String, default: '123, Address.' },
        contactPhones: {
            type: [String],
            default: ['+ 0 123 456 789', '+ 0 129 456 789'],
        },
        copyrightBrand: { type: String, default: 'Electro' },
    },
}, { timestamps: true });
exports.StorefrontSetting = (0, mongoose_1.model)('StorefrontSetting', storefrontSettingSchema);
