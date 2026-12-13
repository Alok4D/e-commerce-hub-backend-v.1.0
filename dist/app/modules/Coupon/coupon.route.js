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
exports.CouponRoutes = void 0;
const express_1 = __importDefault(require("express"));
const http_status_1 = __importDefault(require("http-status"));
const zod_1 = require("zod");
const AppError_1 = __importDefault(require("../../errors/AppError"));
const auth_1 = __importDefault(require("../../middlwares/auth"));
const validateRequest_1 = __importDefault(require("../../middlwares/validateRequest"));
const catchAsync_1 = __importDefault(require("../../utlis/catchAsync"));
const sendResponse_1 = __importDefault(require("../../utlis/sendResponse"));
const user_constant_1 = require("../user/user.constant");
const coupon_model_1 = require("./coupon.model");
const router = express_1.default.Router();
const couponBodySchema = zod_1.z.object({
    body: zod_1.z.object({
        code: zod_1.z.string().trim().min(2).max(40),
        discountType: zod_1.z.enum(['percentage', 'fixed']),
        discountValue: zod_1.z.number().positive(),
        minSpend: zod_1.z.number().min(0).default(0),
        applicableCategoryIds: zod_1.z.array(zod_1.z.string()).optional(),
        usageLimit: zod_1.z.number().int().min(1).default(100),
        expiresAt: zod_1.z.string().min(1),
        isActive: zod_1.z.boolean().optional(),
    }),
});
router.post('/validate', (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const code = String(((_a = req.body) === null || _a === void 0 ? void 0 : _a.code) || '').trim().toUpperCase();
    const subtotal = Number(((_b = req.body) === null || _b === void 0 ? void 0 : _b.subtotal) || 0);
    if (!code) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, 'Coupon code is required.');
    }
    const coupon = yield coupon_model_1.Coupon.findOne({ code });
    if (!coupon || !coupon.isActive) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, `Coupon "${code}" is invalid or inactive.`);
    }
    if (new Date(coupon.expiresAt).getTime() < Date.now()) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, 'This coupon has expired.');
    }
    if (coupon.usageCount >= coupon.usageLimit) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, 'Coupon usage limit has been reached.');
    }
    if (subtotal < coupon.minSpend) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, `Minimum spend of $${coupon.minSpend} required for this coupon.`);
    }
    const discountAmount = coupon.discountType === 'percentage'
        ? Math.round((subtotal * coupon.discountValue) / 100 * 100) / 100
        : Math.min(subtotal, coupon.discountValue);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: `Coupon "${coupon.code}" applied!`,
        data: {
            code: coupon.code,
            discountType: coupon.discountType,
            discountValue: coupon.discountValue,
            discountAmount,
        },
    });
})));
router.get('/', (0, auth_1.default)(user_constant_1.USER_ROLE.admin), (0, catchAsync_1.default)((_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const coupons = yield coupon_model_1.Coupon.find()
        .populate('applicableCategoryIds', 'name slug')
        .sort('-createdAt');
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Coupons retrieved successfully!',
        data: coupons,
    });
})));
router.post('/', (0, auth_1.default)(user_constant_1.USER_ROLE.admin), (0, validateRequest_1.default)(couponBodySchema), (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const coupon = yield coupon_model_1.Coupon.create(Object.assign(Object.assign({}, req.body), { code: req.body.code.toUpperCase() }));
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: 'Coupon created successfully!',
        data: coupon,
    });
})));
router.patch('/:id', (0, auth_1.default)(user_constant_1.USER_ROLE.admin), (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const updated = yield coupon_model_1.Coupon.findByIdAndUpdate(req.params.id, req.body.code
        ? Object.assign(Object.assign({}, req.body), { code: String(req.body.code).toUpperCase() }) : req.body, { new: true, runValidators: true });
    if (!updated) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Coupon not found!');
    }
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Coupon updated successfully!',
        data: updated,
    });
})));
router.delete('/:id', (0, auth_1.default)(user_constant_1.USER_ROLE.admin), (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const deleted = yield coupon_model_1.Coupon.findByIdAndDelete(req.params.id);
    if (!deleted) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Coupon not found!');
    }
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Coupon deleted successfully!',
        data: null,
    });
})));
exports.CouponRoutes = router;
