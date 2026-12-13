"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UploadControllers = void 0;
const http_status_1 = __importDefault(require("http-status"));
const AppError_1 = __importDefault(require("../../errors/AppError"));
const catchAsync_1 = __importDefault(require("../../utlis/catchAsync"));
const cloudinary_1 = require("../../utlis/cloudinary");
const sendResponse_1 = __importDefault(require("../../utlis/sendResponse"));
const uploadSingleImage = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    if (!req.file) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, 'Please attach an image file.');
    }
    const folder = typeof ((_a = req.body) === null || _a === void 0 ? void 0 : _a.folder) === 'string' && req.body.folder.trim()
        ? req.body.folder.trim()
        : 'electro-ecommerce';
    const result = yield (0, cloudinary_1.uploadBufferToCloudinary)(req.file.buffer, folder);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Image uploaded successfully!',
        data: {
            url: result.secure_url,
            publicId: result.public_id,
            width: result.width,
            height: result.height,
        },
    });
}));
const uploadMultipleImages = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const files = req.files;
    if (!files || files.length === 0) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, 'Please attach at least one image file.');
    }
    const folder = typeof ((_a = req.body) === null || _a === void 0 ? void 0 : _a.folder) === 'string' && req.body.folder.trim()
        ? req.body.folder.trim()
        : 'electro-ecommerce/products';
    const results = yield Promise.all(files.map((file) => (0, cloudinary_1.uploadBufferToCloudinary)(file.buffer, folder)));
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Images uploaded successfully!',
        data: results.map((r) => ({
            url: r.secure_url,
            publicId: r.public_id,
            width: r.width,
            height: r.height,
        })),
    });
}));
exports.UploadControllers = {
    uploadSingleImage,
    uploadMultipleImages,
};
