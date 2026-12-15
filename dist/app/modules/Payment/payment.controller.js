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
exports.PaymentControllers = void 0;
const http_status_1 = __importDefault(require("http-status"));
const catchAsync_1 = __importDefault(require("../../utlis/catchAsync"));
const extractOptionalUserId_1 = require("../../utlis/extractOptionalUserId");
const sendResponse_1 = __importDefault(require("../../utlis/sendResponse"));
const payment_service_1 = require("./payment.service");
const createStripeCheckoutSession = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const userId = (0, extractOptionalUserId_1.extractOptionalUserId)(req.headers.authorization);
    const originHeader = typeof req.headers.origin === 'string' ? req.headers.origin : undefined;
    const result = yield payment_service_1.PaymentServices.createStripeCheckoutSession(req.body, userId, originHeader);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Stripe Checkout session created successfully!',
        data: result,
    });
}));
const verifyStripeSession = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield payment_service_1.PaymentServices.verifyStripeSession(req.body.sessionId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Stripe payment verified and order confirmed!',
        data: result,
    });
}));
const cancelStripeSession = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield payment_service_1.PaymentServices.cancelStripeSession(req.body.sessionId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Stripe checkout cancellation recorded.',
        data: result,
    });
}));
const stripeWebhook = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const signature = typeof req.headers['stripe-signature'] === 'string'
        ? req.headers['stripe-signature']
        : undefined;
    const rawBody = Buffer.isBuffer(req.body)
        ? req.body
        : Buffer.from(JSON.stringify(req.body || {}));
    const result = yield payment_service_1.PaymentServices.handleStripeWebhook(rawBody, signature);
    res.status(http_status_1.default.OK).json(result);
}));
exports.PaymentControllers = {
    createStripeCheckoutSession,
    verifyStripeSession,
    cancelStripeSession,
    stripeWebhook,
};
