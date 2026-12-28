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
exports.NewsletterRoutes = void 0;
const express_1 = __importDefault(require("express"));
const http_status_1 = __importDefault(require("http-status"));
const zod_1 = require("zod");
const AppError_1 = __importDefault(require("../../errors/AppError"));
const auth_1 = __importDefault(require("../../middlwares/auth"));
const validateRequest_1 = __importDefault(require("../../middlwares/validateRequest"));
const catchAsync_1 = __importDefault(require("../../utlis/catchAsync"));
const sendResponse_1 = __importDefault(require("../../utlis/sendResponse"));
const user_constant_1 = require("../user/user.constant");
const newsletter_model_1 = require("./newsletter.model");
const router = express_1.default.Router();
const subscribeSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: zod_1.z.string().trim().email('Please enter a valid email address.'),
        source: zod_1.z.string().trim().max(60).optional(),
    }),
});
router.post('/subscribe', (0, validateRequest_1.default)(subscribeSchema), (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const email = String(req.body.email).toLowerCase().trim();
    const source = String(req.body.source || 'elehaus-footer').trim();
    const existing = yield newsletter_model_1.NewsletterSubscriber.findOne({ email });
    if (existing) {
        if (!existing.isActive) {
            existing.isActive = true;
            existing.source = source;
            yield existing.save();
            (0, sendResponse_1.default)(res, {
                statusCode: http_status_1.default.OK,
                success: true,
                message: 'Welcome back! Your newsletter subscription is active again.',
                data: existing,
            });
            return;
        }
        (0, sendResponse_1.default)(res, {
            statusCode: http_status_1.default.OK,
            success: true,
            message: 'You are already subscribed to our newsletter!',
            data: existing,
        });
        return;
    }
    const created = yield newsletter_model_1.NewsletterSubscriber.create({
        email,
        source,
        isActive: true,
    });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: 'Thank you for subscribing! Check your inbox for 10% Off updates.',
        data: created,
    });
})));
router.get('/', (0, auth_1.default)(user_constant_1.USER_ROLE.admin), (0, catchAsync_1.default)((_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const subscribers = yield newsletter_model_1.NewsletterSubscriber.find().sort('-createdAt');
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Newsletter subscribers retrieved successfully!',
        data: subscribers,
    });
})));
router.delete('/:id', (0, auth_1.default)(user_constant_1.USER_ROLE.admin), (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const deleted = yield newsletter_model_1.NewsletterSubscriber.findByIdAndDelete(req.params.id);
    if (!deleted) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Subscriber not found!');
    }
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Subscriber removed successfully!',
        data: null,
    });
})));
exports.NewsletterRoutes = router;
