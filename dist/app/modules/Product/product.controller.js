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
exports.ProductControllers = void 0;
const http_status_1 = __importDefault(require("http-status"));
const catchAsync_1 = __importDefault(require("../../utlis/catchAsync"));
const sendResponse_1 = __importDefault(require("../../utlis/sendResponse"));
const product_service_1 = require("./product.service");
const product_social_1 = require("./product.social");
const getAllProducts = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield product_service_1.ProductServices.getAllProductsFromDB(req.query);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Products retrieved successfully!',
        meta: result.meta,
        data: result.data,
    });
}));
const getVendorProducts = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield product_service_1.ProductServices.getVendorProductsFromDB(req.user.userId, req.query);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Vendor products retrieved successfully!',
        data: result,
    });
}));
const getProductBySlug = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield product_service_1.ProductServices.getProductBySlug(req.params.slug);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Product retrieved successfully!',
        data: result,
    });
}));
const createProduct = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield product_service_1.ProductServices.createProduct(req.body, {
        userId: req.user.userId,
        role: req.user.role,
    });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: req.user.role === 'vendor'
            ? 'Product submitted for Admin approval!'
            : 'Product created successfully!',
        data: result,
    });
}));
const updateProduct = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield product_service_1.ProductServices.updateProduct(req.params.id, req.body, {
        userId: req.user.userId,
        role: req.user.role,
    });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Product updated successfully!',
        data: result,
    });
}));
const approveOrRejectProduct = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield product_service_1.ProductServices.approveOrRejectProduct(req.params.id, req.body.status, req.body.rejectionReason);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: req.body.status === 'published'
            ? 'Product approved and published!'
            : 'Product marked as rejected.',
        data: result,
    });
}));
const deleteProduct = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    yield product_service_1.ProductServices.deleteProduct(req.params.id, {
        userId: req.user.userId,
        role: req.user.role,
    });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Product deleted successfully!',
        data: null,
    });
}));
const imageSearch = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const result = yield product_service_1.ProductServices.imageSearchProducts(req.file, typeof ((_a = req.body) === null || _a === void 0 ? void 0 : _a.keyword) === 'string' ? req.body.keyword : undefined);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Visual product matches retrieved successfully!',
        data: result,
    });
}));
const getFacebookStatus = (0, catchAsync_1.default)((_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield (0, product_social_1.getFacebookConnectionStatus)();
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Facebook connection status retrieved.',
        data: result,
    });
}));
const generateFacebookCaption = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield (0, product_social_1.generateFacebookCaptionWithGemini)(req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'AI Facebook caption generated successfully!',
        data: result,
    });
}));
const publishToFacebook = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const result = yield (0, product_social_1.publishProductToFacebookPage)({
        productId: req.params.id,
        caption: (_a = req.body) === null || _a === void 0 ? void 0 : _a.caption,
        language: (_b = req.body) === null || _b === void 0 ? void 0 : _b.language,
    });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Product published to Facebook Page successfully!',
        data: result,
    });
}));
exports.ProductControllers = {
    getAllProducts,
    getVendorProducts,
    getProductBySlug,
    createProduct,
    updateProduct,
    approveOrRejectProduct,
    deleteProduct,
    imageSearch,
    getFacebookStatus,
    generateFacebookCaption,
    publishToFacebook,
};
