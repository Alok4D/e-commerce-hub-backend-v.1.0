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
exports.WishlistRoutes = void 0;
const express_1 = __importDefault(require("express"));
const http_status_1 = __importDefault(require("http-status"));
const mongoose_1 = require("mongoose");
const auth_1 = __importDefault(require("../../middlwares/auth"));
const catchAsync_1 = __importDefault(require("../../utlis/catchAsync"));
const sendResponse_1 = __importDefault(require("../../utlis/sendResponse"));
const user_constant_1 = require("../user/user.constant");
const wishlist_model_1 = require("./wishlist.model");
const router = express_1.default.Router();
const populateWishlist = (userId) => wishlist_model_1.Wishlist.findOne({ user: userId }).populate({
    path: 'products',
    select: 'title slug frontImage backImage regularPrice salePrice effectivePrice discountBadge stock outOfStock moq warranty sellerName verifiedSeller category',
    populate: { path: 'category', select: 'name slug' },
});
router.get('/', (0, auth_1.default)(user_constant_1.USER_ROLE.user, user_constant_1.USER_ROLE.admin), (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    let doc = yield populateWishlist(req.user.userId);
    if (!doc) {
        yield wishlist_model_1.Wishlist.create({ user: req.user.userId, products: [] });
        doc = yield populateWishlist(req.user.userId);
    }
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Wishlist retrieved successfully!',
        data: doc,
    });
})));
router.post('/toggle/:productId', (0, auth_1.default)(user_constant_1.USER_ROLE.user, user_constant_1.USER_ROLE.admin), (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { productId } = req.params;
    let doc = yield wishlist_model_1.Wishlist.findOne({ user: req.user.userId });
    if (!doc) {
        doc = yield wishlist_model_1.Wishlist.create({ user: req.user.userId, products: [] });
    }
    const exists = doc.products.some((p) => String(p) === productId);
    if (exists) {
        doc.products = doc.products.filter((p) => String(p) !== productId);
    }
    else {
        doc.products.push(new mongoose_1.Types.ObjectId(productId));
    }
    yield doc.save();
    const populated = yield populateWishlist(req.user.userId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: exists
            ? 'Product removed from wishlist!'
            : 'Product added to wishlist!',
        data: populated,
    });
})));
exports.WishlistRoutes = router;
