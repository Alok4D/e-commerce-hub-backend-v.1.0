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
exports.OrderRoutes = void 0;
const express_1 = __importDefault(require("express"));
const http_status_1 = __importDefault(require("http-status"));
const zod_1 = require("zod");
const auth_1 = __importDefault(require("../../middlwares/auth"));
const validateRequest_1 = __importDefault(require("../../middlwares/validateRequest"));
const catchAsync_1 = __importDefault(require("../../utlis/catchAsync"));
const extractOptionalUserId_1 = require("../../utlis/extractOptionalUserId");
const sendResponse_1 = __importDefault(require("../../utlis/sendResponse"));
const user_constant_1 = require("../user/user.constant");
const order_service_1 = require("./order.service");
const router = express_1.default.Router();
const sendOtpSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: zod_1.z.string().email(),
        customerName: zod_1.z.string().optional(),
    }),
});
const verifyOtpSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: zod_1.z.string().email(),
        otp: zod_1.z.string().length(6),
    }),
});
const trackOrderSchema = zod_1.z.object({
    body: zod_1.z.object({
        orderNumber: zod_1.z.string().trim().min(2),
        email: zod_1.z.string().email(),
    }),
});
const vendorOrderStatusSchema = zod_1.z.object({
    body: zod_1.z.object({
        orderStatus: zod_1.z.enum(['Processing', 'Shipped', 'Completed']),
    }),
});
router.post('/send-otp', (0, validateRequest_1.default)(sendOtpSchema), (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield order_service_1.OrderServices.sendCheckoutOtp(req.body.email, req.body.customerName);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Checkout verification OTP sent to your email!',
        data: result,
    });
})));
router.post('/verify-otp', (0, validateRequest_1.default)(verifyOtpSchema), (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield order_service_1.OrderServices.verifyCheckoutOtp(req.body.email, req.body.otp);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Checkout OTP verified!',
        data: result,
    });
})));
router.post('/track', (0, validateRequest_1.default)(trackOrderSchema), (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield order_service_1.OrderServices.trackOrder(req.body.orderNumber, req.body.email);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Order tracking details retrieved!',
        data: result,
    });
})));
router.post('/', (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const userId = (0, extractOptionalUserId_1.extractOptionalUserId)(req.headers.authorization);
    const result = yield order_service_1.OrderServices.createOrder(req.body, userId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: 'Order placed successfully!',
        data: result,
    });
})));
router.get('/my', (0, auth_1.default)(user_constant_1.USER_ROLE.user, user_constant_1.USER_ROLE.vendor, user_constant_1.USER_ROLE.admin), (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield order_service_1.OrderServices.getMyOrders(req.user.userId, req.user.email);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Your orders retrieved successfully!',
        data: result,
    });
})));
router.patch('/:id/cancel', (0, auth_1.default)(user_constant_1.USER_ROLE.user, user_constant_1.USER_ROLE.admin), (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield order_service_1.OrderServices.cancelMyOrder(req.user.userId, req.user.email, req.params.id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Order cancelled successfully!',
        data: result,
    });
})));
router.get('/vendor/my', (0, auth_1.default)(user_constant_1.USER_ROLE.vendor), (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield order_service_1.OrderServices.getVendorOrders(req.user.userId, req.query);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Vendor orders retrieved successfully!',
        data: result,
    });
})));
router.patch('/vendor/:id/status', (0, auth_1.default)(user_constant_1.USER_ROLE.vendor), (0, validateRequest_1.default)(vendorOrderStatusSchema), (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield order_service_1.OrderServices.updateVendorOrderStatus(req.user.userId, req.params.id, req.body.orderStatus);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Vendor order fulfillment status updated!',
        data: result,
    });
})));
router.get('/overview/analytics', (0, auth_1.default)(user_constant_1.USER_ROLE.admin), (0, catchAsync_1.default)((_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield order_service_1.OrderServices.getAdminOverviewAnalytics();
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Dashboard overview analytics retrieved!',
        data: result,
    });
})));
router.get('/', (0, auth_1.default)(user_constant_1.USER_ROLE.admin), (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield order_service_1.OrderServices.getAllOrdersAdmin(req.query);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'All orders retrieved successfully!',
        data: result,
    });
})));
router.patch('/:id/status', (0, auth_1.default)(user_constant_1.USER_ROLE.admin), (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield order_service_1.OrderServices.updateOrderStatusAdmin(req.params.id, req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Order status updated successfully!',
        data: result,
    });
})));
exports.OrderRoutes = router;
