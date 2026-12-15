"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const cors_1 = __importDefault(require("cors"));
const express_1 = __importDefault(require("express"));
const config_1 = __importDefault(require("./app/config"));
const globalErrorHandler_1 = __importDefault(require("./app/middlwares/globalErrorHandler"));
const notFound_1 = __importDefault(require("./app/middlwares/notFound"));
const payment_controller_1 = require("./app/modules/Payment/payment.controller");
const routes_1 = __importDefault(require("./app/routes"));
const app = (0, express_1.default)();
const envOrigins = (config_1.default.client_url || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
const allowedOrigins = Array.from(new Set([
    ...envOrigins,
    'https://e-commerce-hub-frontend-v10.vercel.app',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
]));
// Stripe webhook needs raw request body for signature verification before express.json()
app.post('/api/v1/payment/stripe/webhook', express_1.default.raw({ type: 'application/json' }), payment_controller_1.PaymentControllers.stripeWebhook);
// Parsers
app.use(express_1.default.json());
app.use((0, cookie_parser_1.default)());
app.use((0, cors_1.default)({
    origin: (origin, callback) => {
        if (!origin ||
            allowedOrigins.includes(origin) ||
            /^https:\/\/e-commerce-hub-frontend.*\.vercel\.app$/i.test(origin)) {
            callback(null, true);
            return;
        }
        callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
}));
// Application routes
app.use('/api/v1', routes_1.default);
// Health check
app.get('/', (_req, res) => {
    res.status(200).json({
        success: true,
        message: 'Electro E-Commerce Hub API is running!',
        version: '1.0.0',
    });
});
// Global error handler
app.use(globalErrorHandler_1.default);
// 404 Not Found
app.use(notFound_1.default);
exports.default = app;
