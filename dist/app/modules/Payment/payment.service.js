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
exports.PaymentServices = void 0;
const http_status_1 = __importDefault(require("http-status"));
const stripe_1 = __importDefault(require("stripe"));
const config_1 = __importDefault(require("../../config"));
const AppError_1 = __importDefault(require("../../errors/AppError"));
const order_model_1 = require("../Order/order.model");
const order_service_1 = require("../Order/order.service");
let stripeInstance = null;
function getStripeClient() {
    if (!config_1.default.stripe.secret_key) {
        throw new AppError_1.default(http_status_1.default.SERVICE_UNAVAILABLE, 'Stripe secret key is not configured on the server.');
    }
    if (!stripeInstance) {
        stripeInstance = new stripe_1.default(config_1.default.stripe.secret_key);
    }
    return stripeInstance;
}
function resolveFrontendBaseUrl(originHeader) {
    if (originHeader &&
        (/^http:\/\/(localhost|127\.0\.0\.1):3000$/i.test(originHeader) ||
            /^https:\/\/e-commerce-hub-frontend.*\.vercel\.app$/i.test(originHeader))) {
        return originHeader.replace(/\/+$/, '');
    }
    return config_1.default.storefront_url.replace(/\/+$/, '');
}
const createStripeCheckoutSession = (payload, userId, originHeader) => __awaiter(void 0, void 0, void 0, function* () {
    const stripe = getStripeClient();
    const draft = yield order_service_1.OrderServices.prepareOrderDraft(payload);
    if (draft.totalAmount < 0.5) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, 'Stripe requires a minimum order total of $0.50 USD.');
    }
    const now = new Date();
    const pendingOrder = yield order_model_1.Order.create({
        orderNumber: draft.orderNumber,
        user: userId || undefined,
        customerName: draft.customerName,
        customerEmail: draft.customerEmail,
        customerPhone: draft.customerPhone,
        shippingAddress: draft.shippingAddress,
        shippingMethod: draft.shippingMethod,
        paymentMethod: 'Stripe',
        paymentStatus: 'Pending',
        orderStatus: 'Pending',
        subtotal: draft.subtotal,
        shippingCost: draft.shippingCost,
        discountAmount: draft.discountAmount,
        totalAmount: draft.totalAmount,
        couponCode: draft.couponCode,
        otpVerified: false,
        stockDeducted: false,
        orderNotes: draft.orderNotes,
        items: draft.items,
        trackingSteps: order_service_1.OrderServices.buildTrackingSteps('Pending', now),
    });
    const lineItems = draft.items.map((item) => ({
        price_data: {
            currency: 'usd',
            product_data: Object.assign({ name: item.title }, (item.image.startsWith('http') ? { images: [item.image] } : {})),
            unit_amount: Math.round(item.price * 100),
        },
        quantity: item.qty,
    }));
    if (draft.shippingCost > 0) {
        lineItems.push({
            price_data: {
                currency: 'usd',
                product_data: {
                    name: draft.shippingMethod,
                },
                unit_amount: Math.round(draft.shippingCost * 100),
            },
            quantity: 1,
        });
    }
    let discounts;
    if (draft.discountAmount > 0) {
        const coupon = yield stripe.coupons.create({
            amount_off: Math.round(draft.discountAmount * 100),
            currency: 'usd',
            duration: 'once',
            name: draft.couponCode ? `Coupon ${draft.couponCode}` : 'Store Discount',
        });
        discounts = [{ coupon: coupon.id }];
    }
    const baseUrl = resolveFrontendBaseUrl(originHeader);
    try {
        const session = yield stripe.checkout.sessions.create(Object.assign(Object.assign({ mode: 'payment', customer_email: draft.customerEmail, line_items: lineItems }, (discounts ? { discounts } : {})), { metadata: {
                orderId: String(pendingOrder._id),
                orderNumber: draft.orderNumber,
                userId: userId || '',
            }, success_url: `${baseUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}&order=${encodeURIComponent(draft.orderNumber)}`, cancel_url: `${baseUrl}/checkout/cancel?session_id={CHECKOUT_SESSION_ID}&order=${encodeURIComponent(draft.orderNumber)}` }));
        pendingOrder.stripeSessionId = session.id;
        yield pendingOrder.save();
        return {
            checkoutUrl: session.url,
            sessionId: session.id,
            orderNumber: draft.orderNumber,
            orderId: String(pendingOrder._id),
        };
    }
    catch (err) {
        yield order_model_1.Order.findByIdAndDelete(pendingOrder._id).catch(() => null);
        throw err;
    }
});
const verifyStripeSession = (sessionId) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const stripe = getStripeClient();
    const session = yield stripe.checkout.sessions.retrieve(sessionId);
    const orderId = (_a = session.metadata) === null || _a === void 0 ? void 0 : _a.orderId;
    const order = orderId
        ? yield order_model_1.Order.findById(orderId)
        : yield order_model_1.Order.findOne({ stripeSessionId: session.id });
    if (!order) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Matching order for this Stripe session was not found.');
    }
    if (session.payment_status !== 'paid') {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, 'Payment has not been completed on Stripe yet.');
    }
    const txId = typeof session.payment_intent === 'string'
        ? session.payment_intent
        : ((_b = session.payment_intent) === null || _b === void 0 ? void 0 : _b.id) || session.id;
    return order_service_1.OrderServices.finalizeOnlinePaidOrder(String(order._id), txId);
});
const cancelStripeSession = (sessionId) => __awaiter(void 0, void 0, void 0, function* () {
    const order = yield order_model_1.Order.findOne({ stripeSessionId: sessionId });
    if (!order) {
        return null;
    }
    if (order.paymentStatus === 'Paid') {
        return order;
    }
    order.paymentStatus = 'Failed';
    order.orderStatus = 'Cancelled';
    order.trackingSteps = order_service_1.OrderServices.buildTrackingSteps('Cancelled', order.createdAt || new Date());
    yield order.save();
    return order;
});
const handleStripeWebhook = (rawBody, signature) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const stripe = getStripeClient();
    if (!config_1.default.stripe.webhook_secret) {
        throw new AppError_1.default(http_status_1.default.SERVICE_UNAVAILABLE, 'Stripe webhook secret is not configured.');
    }
    if (!signature) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, 'Missing stripe-signature header.');
    }
    let event;
    try {
        event = stripe.webhooks.constructEvent(rawBody, signature, config_1.default.stripe.webhook_secret);
    }
    catch (err) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, err instanceof Error
            ? `Webhook signature verification failed: ${err.message}`
            : 'Invalid Stripe webhook signature.');
    }
    if (event.type === 'checkout.session.completed') {
        const session = event.data.object;
        if (session.payment_status === 'paid') {
            const orderId = (_a = session.metadata) === null || _a === void 0 ? void 0 : _a.orderId;
            const targetOrder = orderId
                ? yield order_model_1.Order.findById(orderId)
                : yield order_model_1.Order.findOne({ stripeSessionId: session.id });
            if (targetOrder) {
                const txId = typeof session.payment_intent === 'string'
                    ? session.payment_intent
                    : ((_b = session.payment_intent) === null || _b === void 0 ? void 0 : _b.id) || session.id;
                yield order_service_1.OrderServices.finalizeOnlinePaidOrder(String(targetOrder._id), txId);
            }
        }
    }
    else if (event.type === 'checkout.session.expired') {
        const session = event.data.object;
        yield cancelStripeSession(session.id);
    }
    return { received: true, type: event.type };
});
exports.PaymentServices = {
    createStripeCheckoutSession,
    verifyStripeSession,
    cancelStripeSession,
    handleStripeWebhook,
};
