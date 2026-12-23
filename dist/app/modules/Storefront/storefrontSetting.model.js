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
}, { timestamps: true });
exports.StorefrontSetting = (0, mongoose_1.model)('StorefrontSetting', storefrontSettingSchema);
