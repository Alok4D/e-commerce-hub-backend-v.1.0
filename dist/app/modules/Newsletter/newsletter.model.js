"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NewsletterSubscriber = void 0;
const mongoose_1 = require("mongoose");
const newsletterSubscriberSchema = new mongoose_1.Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    source: {
        type: String,
        default: 'elehaus-footer',
        trim: true,
    },
    isActive: {
        type: Boolean,
        default: true,
    },
}, { timestamps: true });
exports.NewsletterSubscriber = (0, mongoose_1.model)('NewsletterSubscriber', newsletterSubscriberSchema);
