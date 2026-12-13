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
exports.ContactRoutes = void 0;
const express_1 = __importDefault(require("express"));
const http_status_1 = __importDefault(require("http-status"));
const zod_1 = require("zod");
const AppError_1 = __importDefault(require("../../errors/AppError"));
const auth_1 = __importDefault(require("../../middlwares/auth"));
const validateRequest_1 = __importDefault(require("../../middlwares/validateRequest"));
const catchAsync_1 = __importDefault(require("../../utlis/catchAsync"));
const sendEmail_1 = require("../../utlis/sendEmail");
const sendResponse_1 = __importDefault(require("../../utlis/sendResponse"));
const user_constant_1 = require("../user/user.constant");
const contact_model_1 = require("./contact.model");
const router = express_1.default.Router();
const createContactSchema = zod_1.z.object({
    body: zod_1.z.object({
        name: zod_1.z.string().trim().min(2).max(100),
        email: zod_1.z.string().email(),
        subject: zod_1.z.string().trim().min(2).max(160),
        message: zod_1.z.string().trim().min(5).max(2000),
    }),
});
router.post('/', (0, validateRequest_1.default)(createContactSchema), (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const created = yield contact_model_1.ContactMessage.create(req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: 'Your inquiry has been received! We will reply shortly.',
        data: created,
    });
})));
router.get('/', (0, auth_1.default)(user_constant_1.USER_ROLE.admin), (0, catchAsync_1.default)((_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const msgs = yield contact_model_1.ContactMessage.find().sort('-createdAt');
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Contact messages retrieved successfully!',
        data: msgs,
    });
})));
router.patch('/:id/read', (0, auth_1.default)(user_constant_1.USER_ROLE.admin), (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const msg = yield contact_model_1.ContactMessage.findByIdAndUpdate(req.params.id, { status: 'read' }, { new: true });
    if (!msg) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Message not found!');
    }
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Message marked as read.',
        data: msg,
    });
})));
router.patch('/:id/reply', (0, auth_1.default)(user_constant_1.USER_ROLE.admin), (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const replyText = String(((_a = req.body) === null || _a === void 0 ? void 0 : _a.replyText) || '').trim();
    if (!replyText) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, 'Reply text is required.');
    }
    const msg = yield contact_model_1.ContactMessage.findByIdAndUpdate(req.params.id, { status: 'replied', replyText }, { new: true });
    if (!msg) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Message not found!');
    }
    try {
        yield (0, sendEmail_1.sendEmail)({
            to: msg.email,
            subject: `Re: ${msg.subject}`,
            text: replyText,
            html: `<p>Hi ${msg.name},</p><p>${replyText}</p><p>Regards,<br/>Electro Support</p>`,
        });
    }
    catch (_b) {
        // Save reply even if SMTP fails
    }
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Reply saved and emailed to customer!',
        data: msg,
    });
})));
exports.ContactRoutes = router;
