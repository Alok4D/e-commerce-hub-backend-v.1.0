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
exports.ReviewRoutes = void 0;
const express_1 = __importDefault(require("express"));
const http_status_1 = __importDefault(require("http-status"));
const zod_1 = require("zod");
const AppError_1 = __importDefault(require("../../errors/AppError"));
const auth_1 = __importDefault(require("../../middlwares/auth"));
const validateRequest_1 = __importDefault(require("../../middlwares/validateRequest"));
const catchAsync_1 = __importDefault(require("../../utlis/catchAsync"));
const sendResponse_1 = __importDefault(require("../../utlis/sendResponse"));
const order_model_1 = require("../Order/order.model");
const product_model_1 = require("../Product/product.model");
const user_constant_1 = require("../user/user.constant");
const review_model_1 = require("./review.model");
const router = express_1.default.Router();
function checkUserReviewEligibility(userId, email, productId) {
    return __awaiter(this, void 0, void 0, function* () {
        const normalizedEmail = email.trim().toLowerCase();
        const existingReview = yield review_model_1.Review.findOne({
            product: productId,
            $or: [{ user: userId }, { customerEmail: normalizedEmail }],
        });
        if (existingReview) {
            return {
                canReview: false,
                hasReviewed: true,
                reason: 'You have already submitted a review for this product.',
            };
        }
        const completedOrder = yield order_model_1.Order.findOne({
            $or: [{ user: userId }, { customerEmail: normalizedEmail }],
            'items.product': productId,
            orderStatus: 'Completed',
        });
        if (!completedOrder) {
            return {
                canReview: false,
                hasReviewed: false,
                reason: 'Only verified customers who purchased and received (Completed) this product can submit a review.',
            };
        }
        return {
            canReview: true,
            hasReviewed: false,
            reason: '',
        };
    });
}
function syncProductRating(productId) {
    return __awaiter(this, void 0, void 0, function* () {
        const approved = yield review_model_1.Review.find({ product: productId, status: 'approved' });
        const reviewsCount = approved.length;
        const rating = reviewsCount > 0
            ? Math.round((approved.reduce((sum, r) => sum + r.rating, 0) / reviewsCount) * 10) / 10
            : 5;
        yield product_model_1.Product.findByIdAndUpdate(productId, { rating, reviewsCount });
    });
}
const createReviewSchema = zod_1.z.object({
    body: zod_1.z.object({
        productId: zod_1.z.string().min(1),
        rating: zod_1.z.number().int().min(1).max(5),
        comment: zod_1.z.string().trim().min(3).max(1000),
    }),
});
router.get('/product/:productId', (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const reviews = yield review_model_1.Review.find({
        product: req.params.productId,
        status: 'approved',
    }).sort('-createdAt');
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Product reviews retrieved!',
        data: reviews,
    });
})));
router.get('/my', (0, auth_1.default)(user_constant_1.USER_ROLE.user, user_constant_1.USER_ROLE.admin), (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const reviews = yield review_model_1.Review.find({
        $or: [{ user: req.user.userId }, { customerEmail: req.user.email }],
    })
        .populate('product', 'title slug frontImage')
        .sort('-createdAt');
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Your reviews retrieved!',
        data: reviews,
    });
})));
router.get('/eligibility/:productId', (0, auth_1.default)(user_constant_1.USER_ROLE.user, user_constant_1.USER_ROLE.admin), (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield checkUserReviewEligibility(req.user.userId, req.user.email, req.params.productId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Review eligibility checked!',
        data: result,
    });
})));
router.post('/', (0, auth_1.default)(user_constant_1.USER_ROLE.user, user_constant_1.USER_ROLE.admin), (0, validateRequest_1.default)(createReviewSchema), (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const product = yield product_model_1.Product.findById(req.body.productId);
    if (!product) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Product not found!');
    }
    const eligibility = yield checkUserReviewEligibility(req.user.userId, req.user.email, String(product._id));
    if (!eligibility.canReview) {
        throw new AppError_1.default(http_status_1.default.FORBIDDEN, eligibility.reason);
    }
    const review = yield review_model_1.Review.create({
        product: product._id,
        user: req.user.userId,
        customerName: req.body.customerName || req.user.email.split('@')[0],
        customerEmail: req.user.email,
        rating: req.body.rating,
        comment: req.body.comment,
        status: 'approved',
    });
    yield syncProductRating(String(product._id));
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: 'Review submitted successfully!',
        data: review,
    });
})));
router.get('/vendor/my', (0, auth_1.default)(user_constant_1.USER_ROLE.vendor), (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const vendorProducts = yield product_model_1.Product.find({
        ownerUser: req.user.userId,
        isDeleted: false,
    }).select('_id');
    const productIds = vendorProducts.map((p) => p._id);
    const reviews = yield review_model_1.Review.find({ product: { $in: productIds } })
        .populate('product', 'title slug frontImage')
        .sort('-createdAt');
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Vendor product reviews retrieved!',
        data: reviews,
    });
})));
router.patch('/:id/reply', (0, auth_1.default)(user_constant_1.USER_ROLE.vendor), (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const existing = yield review_model_1.Review.findById(req.params.id).populate('product', 'ownerUser');
    if (!existing) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Review not found!');
    }
    const prod = existing.product;
    if (!prod || String(prod.ownerUser) !== req.user.userId) {
        throw new AppError_1.default(http_status_1.default.FORBIDDEN, 'You can only reply to reviews on your own products.');
    }
    existing.adminReply = String(((_a = req.body) === null || _a === void 0 ? void 0 : _a.replyText) || '').trim();
    yield existing.save();
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Reply saved successfully!',
        data: existing,
    });
})));
router.get('/', (0, auth_1.default)(user_constant_1.USER_ROLE.admin), (0, catchAsync_1.default)((_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const reviews = yield review_model_1.Review.find()
        .populate('product', 'title slug frontImage')
        .sort('-createdAt');
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'All reviews retrieved!',
        data: reviews,
    });
})));
router.patch('/:id', (0, auth_1.default)(user_constant_1.USER_ROLE.admin), (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const updated = yield review_model_1.Review.findByIdAndUpdate(req.params.id, Object.assign(Object.assign({}, (req.body.status ? { status: req.body.status } : {})), (req.body.adminReply !== undefined
        ? { adminReply: req.body.adminReply }
        : {})), { new: true, runValidators: true });
    if (!updated) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Review not found!');
    }
    yield syncProductRating(String(updated.product));
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Review updated successfully!',
        data: updated,
    });
})));
router.delete('/:id', (0, auth_1.default)(user_constant_1.USER_ROLE.admin), (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const deleted = yield review_model_1.Review.findByIdAndDelete(req.params.id);
    if (!deleted) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Review not found!');
    }
    yield syncProductRating(String(deleted.product));
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Review deleted!',
        data: null,
    });
})));
exports.ReviewRoutes = router;
