"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentRoutes = void 0;
const express_1 = __importDefault(require("express"));
const validateRequest_1 = __importDefault(require("../../middlwares/validateRequest"));
const payment_controller_1 = require("./payment.controller");
const payment_validation_1 = require("./payment.validation");
const router = express_1.default.Router();
router.post('/stripe/create-checkout-session', (0, validateRequest_1.default)(payment_validation_1.PaymentValidation.createStripeSessionSchema), payment_controller_1.PaymentControllers.createStripeCheckoutSession);
router.post('/stripe/verify-session', (0, validateRequest_1.default)(payment_validation_1.PaymentValidation.sessionIdSchema), payment_controller_1.PaymentControllers.verifyStripeSession);
router.post('/stripe/cancel-session', (0, validateRequest_1.default)(payment_validation_1.PaymentValidation.sessionIdSchema), payment_controller_1.PaymentControllers.cancelStripeSession);
exports.PaymentRoutes = router;
