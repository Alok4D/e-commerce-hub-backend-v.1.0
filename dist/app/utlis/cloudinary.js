"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadBufferToCloudinary = void 0;
const cloudinary_1 = require("cloudinary");
const http_status_1 = __importDefault(require("http-status"));
const config_1 = __importDefault(require("../config"));
const AppError_1 = __importDefault(require("../errors/AppError"));
cloudinary_1.v2.config({
    cloud_name: config_1.default.cloudinary.cloud_name,
    api_key: config_1.default.cloudinary.api_key,
    api_secret: config_1.default.cloudinary.api_secret,
});
const uploadBufferToCloudinary = (buffer, folder = 'electro-ecommerce') => {
    if (!config_1.default.cloudinary.cloud_name ||
        !config_1.default.cloudinary.api_key ||
        !config_1.default.cloudinary.api_secret) {
        throw new AppError_1.default(http_status_1.default.INTERNAL_SERVER_ERROR, 'Cloudinary credentials are not configured on the server.');
    }
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary_1.v2.uploader.upload_stream({
            folder,
            resource_type: 'image',
        }, (error, result) => {
            if (error || !result) {
                reject(new AppError_1.default(http_status_1.default.BAD_GATEWAY, (error === null || error === void 0 ? void 0 : error.message) || 'Cloudinary image upload failed.'));
                return;
            }
            resolve(result);
        });
        uploadStream.end(buffer);
    });
};
exports.uploadBufferToCloudinary = uploadBufferToCloudinary;
