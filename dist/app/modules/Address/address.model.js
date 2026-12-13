"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Address = void 0;
const mongoose_1 = require("mongoose");
const addressSchema = new mongoose_1.Schema({
    user: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true,
    },
    label: {
        type: String,
        default: 'Home',
        trim: true,
    },
    fullName: {
        type: String,
        required: [true, 'Full name is required'],
        trim: true,
    },
    phone: {
        type: String,
        required: [true, 'Phone number is required'],
        trim: true,
    },
    division: {
        type: String,
        required: [true, 'Division is required'],
        trim: true,
    },
    district: {
        type: String,
        required: [true, 'District is required'],
        trim: true,
    },
    upazila: {
        type: String,
        required: [true, 'Upazila / Thana is required'],
        trim: true,
    },
    streetAddress: {
        type: String,
        required: [true, 'Street address is required'],
        trim: true,
    },
    isDefault: {
        type: Boolean,
        default: false,
    },
}, { timestamps: true });
exports.Address = (0, mongoose_1.model)('Address', addressSchema);
