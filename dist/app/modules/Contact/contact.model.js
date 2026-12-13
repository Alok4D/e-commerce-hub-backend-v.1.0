"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContactMessage = void 0;
const mongoose_1 = require("mongoose");
const contactMessageSchema = new mongoose_1.Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    status: {
        type: String,
        enum: ['unread', 'read', 'replied'],
        default: 'unread',
    },
    replyText: { type: String, default: '' },
}, { timestamps: true });
exports.ContactMessage = (0, mongoose_1.model)('ContactMessage', contactMessageSchema);
