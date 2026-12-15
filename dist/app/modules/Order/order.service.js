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
exports.OrderServices = void 0;
const http_status_1 = __importDefault(require("http-status"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const config_1 = __importDefault(require("../../config"));
const AppError_1 = __importDefault(require("../../errors/AppError"));
const brand_model_1 = require("../Brand/brand.model");
const cart_model_1 = require("../Cart/cart.model");
const category_model_1 = require("../Category/category.model");
const coupon_model_1 = require("../Coupon/coupon.model");
const product_model_1 = require("../Product/product.model");
const user_model_1 = require("../user/user.model");
const otp_1 = require("../../utlis/otp");
const sendEmail_1 = require("../../utlis/sendEmail");
const order_model_1 = require("./order.model");
function buildTrackingSteps(status, createdAt) {
    const formatted = createdAt.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
    if (status === 'Cancelled') {
        return [
            { label: 'Order Placed', date: formatted, done: true },
            { label: 'Cancelled', date: formatted, done: true },
        ];
    }
    return [
        { label: 'Order Placed', date: formatted, done: true },
        {
            label: 'Processing',
            date: ['Processing', 'Shipped', 'Completed'].includes(status)
                ? formatted
                : 'Pending',
            done: ['Processing', 'Shipped', 'Completed'].includes(status),
        },
        {
            label: 'Shipped',
            date: ['Shipped', 'Completed'].includes(status) ? formatted : 'Pending',
            done: ['Shipped', 'Completed'].includes(status),
        },
        {
            label: 'Completed',
            date: status === 'Completed' ? formatted : 'Estimated 2-4 days',
            done: status === 'Completed',
        },
    ];
}
const sendCheckoutOtp = (email, customerName) => __awaiter(void 0, void 0, void 0, function* () {
    const normalized = email.trim().toLowerCase();
    const code = (0, otp_1.generateOtp)();
    const expiresAt = new Date(Date.now() + config_1.default.otp_expires_in_minutes * 60 * 1000);
    yield order_model_1.CheckoutOtp.deleteMany({ email: normalized });
    yield order_model_1.CheckoutOtp.create({
        email: normalized,
        otpHash: (0, otp_1.hashOtp)(code),
        expiresAt,
    });
    yield (0, sendEmail_1.sendEmail)({
        to: normalized,
        subject: 'Electro Store - Order Verification OTP',
        text: `Your order verification OTP is ${code}. Valid for ${config_1.default.otp_expires_in_minutes} minutes.`,
        html: `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; border: 1px solid #ebebeb; padding: 24px;">
        <h2 style="margin: 0 0 12px; color: #000000;">Order Authenticity Verification</h2>
        <p style="color: #555555; font-size: 14px;">Hi ${customerName || 'Valued Customer'},</p>
        <p style="color: #555555; font-size: 14px;">Use the 6-digit OTP code below to confirm and place your order on Electro:</p>
        <div style="margin: 20px 0; padding: 14px; background: #fafafa; border: 1px dashed #F03333; text-align: center; font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #000000;">
          ${code}
        </div>
        <p style="color: #888888; font-size: 12px;">This code expires in ${config_1.default.otp_expires_in_minutes} minutes.</p>
      </div>
    `,
    });
    return {
        email: normalized,
        expiresInMinutes: config_1.default.otp_expires_in_minutes,
    };
});
const verifyCheckoutOtp = (email, otp) => __awaiter(void 0, void 0, void 0, function* () {
    const normalized = email.trim().toLowerCase();
    const record = yield order_model_1.CheckoutOtp.findOne({ email: normalized });
    if (!record || record.expiresAt.getTime() < Date.now()) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, 'OTP has expired or was not requested. Please request a new code.');
    }
    const matched = (0, otp_1.verifyOtpHash)(otp.trim(), record.otpHash);
    if (!matched) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, 'Invalid OTP code!');
    }
    yield order_model_1.CheckoutOtp.deleteMany({ email: normalized });
    const otpVerificationToken = jsonwebtoken_1.default.sign({ email: normalized, purpose: 'checkout_otp' }, config_1.default.jwt_access_secret, { expiresIn: '15m' });
    return { otpVerified: true, otpVerificationToken };
});
const createOrder = (payload, userId) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const token = String(payload.otpVerificationToken || '');
    if (!token) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, 'OTP verification is required before placing an order.');
    }
    let decodedOtp;
    try {
        decodedOtp = jsonwebtoken_1.default.verify(token, config_1.default.jwt_access_secret);
    }
    catch (_b) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, 'Order OTP verification expired. Please verify OTP again.');
    }
    const customerEmail = String(payload.customerEmail || '').trim().toLowerCase();
    if (decodedOtp.purpose !== 'checkout_otp' ||
        decodedOtp.email !== customerEmail) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, 'OTP token does not match customer email.');
    }
    const rawItems = Array.isArray(payload.items) ? payload.items : [];
    if (rawItems.length === 0) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, 'Order must contain items.');
    }
    let subtotal = 0;
    const orderItems = [];
    for (const item of rawItems) {
        const product = yield product_model_1.Product.findOne({
            _id: item.productId,
            isDeleted: false,
        }).populate('category', 'name');
        if (!product) {
            throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Ordered product not found!');
        }
        const qty = Math.max(1, Number((_a = item.qty) !== null && _a !== void 0 ? _a : item.quantity) || 1);
        if (qty < (product.moq || 1)) {
            throw new AppError_1.default(http_status_1.default.BAD_REQUEST, `${product.title} requires a minimum order quantity (MOQ) of ${product.moq} pcs.`);
        }
        if (product.stock < qty) {
            throw new AppError_1.default(http_status_1.default.BAD_REQUEST, `Insufficient stock for ${product.title}. Available: ${product.stock}`);
        }
        const price = product.effectivePrice;
        subtotal += price * qty;
        const catDoc = product.category;
        orderItems.push({
            product: product._id,
            title: product.title,
            image: product.frontImage,
            qty,
            price,
            categoriesLabel: (catDoc === null || catDoc === void 0 ? void 0 : catDoc.name) || 'Electronics',
        });
        const nextStock = product.stock - qty;
        yield product_model_1.Product.findByIdAndUpdate(product._id, {
            stock: nextStock,
            outOfStock: nextStock <= 0,
            $inc: { popularity: qty },
        });
    }
    let discountAmount = 0;
    let couponCode = '';
    if (typeof payload.couponCode === 'string' && payload.couponCode.trim()) {
        const code = payload.couponCode.trim().toUpperCase();
        const coupon = yield coupon_model_1.Coupon.findOne({ code, isActive: true });
        if (coupon &&
            new Date(coupon.expiresAt).getTime() >= Date.now() &&
            coupon.usageCount < coupon.usageLimit &&
            subtotal >= coupon.minSpend) {
            couponCode = coupon.code;
            discountAmount =
                coupon.discountType === 'percentage'
                    ? Math.round(((subtotal * coupon.discountValue) / 100) * 100) / 100
                    : Math.min(subtotal, coupon.discountValue);
            yield coupon_model_1.Coupon.findByIdAndUpdate(coupon._id, { $inc: { usageCount: 1 } });
        }
    }
    const rawMethod = String(payload.shippingMethod || 'Standard delivery');
    const lowerShip = rawMethod.toLowerCase();
    const isPickup = lowerShip.includes('pickup');
    const shippingCost = isPickup ? 0 : subtotal >= 75 ? 0 : 15;
    const shippingMethod = isPickup
        ? 'Store pickup'
        : subtotal >= 75
            ? 'Free shipping'
            : 'Standard delivery ($15)';
    const totalAmount = Math.max(0, Math.round((subtotal - discountAmount + shippingCost) * 100) / 100);
    const paymentMethod = 'Cash on delivery';
    const orderNumber = `ELC-${Math.floor(1000 + Math.random() * 9000)}-${Date.now()
        .toString()
        .slice(-3)}`;
    const rawAddr = (payload.shippingAddress || {});
    const shippingAddress = {
        country: rawAddr.country || 'Bangladesh',
        division: rawAddr.division || rawAddr.state || 'Dhaka',
        district: rawAddr.district || rawAddr.city || 'Dhaka',
        upazila: rawAddr.upazila || rawAddr.city || 'Sadar',
        streetAddress: rawAddr.streetAddress ||
            [rawAddr.street1, rawAddr.street2].filter(Boolean).join(', ') ||
            'Address pending',
        postcode: rawAddr.postcode || '',
    };
    const now = new Date();
    const created = yield order_model_1.Order.create({
        orderNumber,
        user: userId || undefined,
        customerName: payload.customerName,
        customerEmail,
        customerPhone: payload.customerPhone,
        shippingAddress,
        shippingMethod,
        paymentMethod,
        paymentStatus: 'Unpaid (COD)',
        orderStatus: 'Pending',
        subtotal,
        shippingCost,
        discountAmount,
        totalAmount,
        couponCode,
        otpVerified: true,
        orderNotes: payload.orderNotes || '',
        items: orderItems,
        trackingSteps: buildTrackingSteps('Pending', now),
    });
    if (userId) {
        yield cart_model_1.Cart.findOneAndUpdate({ user: userId }, { items: [] });
        yield user_model_1.User.findByIdAndUpdate(userId, {
            $inc: { points: Math.floor(totalAmount) },
        });
    }
    (0, sendEmail_1.sendEmail)({
        to: customerEmail,
        subject: `Electro Store - Order Confirmation #${orderNumber}`,
        text: `Thank you for your order #${orderNumber}. Total: $${totalAmount.toFixed(2)} (Cash on delivery).`,
        html: `
      <div style="font-family: Arial, sans-serif; max-width: 540px; margin: 0 auto; border: 1px solid #ebebeb; padding: 24px;">
        <h2 style="margin: 0 0 12px; color: #000000;">Order Confirmed (#${orderNumber})</h2>
        <p style="color: #555555; font-size: 14px;">Hi ${payload.customerName},</p>
        <p style="color: #555555; font-size: 14px;">We have received your Cash on Delivery order. Here is your summary:</p>
        <p style="font-size: 14px; color: #000;"><strong>Subtotal:</strong> $${subtotal.toFixed(2)}<br/><strong>Shipping (${shippingMethod}):</strong> $${shippingCost.toFixed(2)}<br/>${discountAmount > 0 ? `<strong>Discount (${couponCode}):</strong> -$${discountAmount.toFixed(2)}<br/>` : ''}<strong>Total (COD):</strong> $${totalAmount.toFixed(2)}</p>
        <p style="color: #888888; font-size: 12px;">You can track this order anytime using Order ID <strong>#${orderNumber}</strong> and email <strong>${customerEmail}</strong>.</p>
      </div>
    `,
    }).catch(() => { });
    return created;
});
function adjustStockForItems(items, direction) {
    return __awaiter(this, void 0, void 0, function* () {
        for (const item of items) {
            const product = yield product_model_1.Product.findById(item.product);
            if (!product)
                continue;
            const nextStock = direction === 'restore'
                ? product.stock + item.qty
                : Math.max(0, product.stock - item.qty);
            yield product_model_1.Product.findByIdAndUpdate(product._id, {
                stock: nextStock,
                outOfStock: nextStock <= 0,
            });
        }
    });
}
const getMyOrders = (userId, email) => __awaiter(void 0, void 0, void 0, function* () {
    return order_model_1.Order.find({
        $or: [{ user: userId }, { customerEmail: email.toLowerCase() }],
    })
        .populate('items.product', 'slug')
        .sort('-createdAt');
});
const cancelMyOrder = (userId, email, orderId) => __awaiter(void 0, void 0, void 0, function* () {
    const order = yield order_model_1.Order.findOne({
        _id: orderId,
        $or: [{ user: userId }, { customerEmail: email.toLowerCase() }],
    });
    if (!order) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Order not found!');
    }
    if (order.orderStatus !== 'Pending' && order.orderStatus !== 'Processing') {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, 'Only Pending or Processing orders can be cancelled.');
    }
    order.orderStatus = 'Cancelled';
    order.trackingSteps = buildTrackingSteps('Cancelled', order.createdAt || new Date());
    yield order.save();
    yield adjustStockForItems(order.items, 'restore');
    return order;
});
const trackOrder = (orderNumber, email) => __awaiter(void 0, void 0, void 0, function* () {
    const normalizedNum = orderNumber.replace(/^#/, '').trim();
    const order = yield order_model_1.Order.findOne({
        orderNumber: { $regex: `^${normalizedNum}$`, $options: 'i' },
        customerEmail: email.trim().toLowerCase(),
    });
    if (!order) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'No order matched that Order ID and Billing Email.');
    }
    return order;
});
const getAllOrdersAdmin = (query) => __awaiter(void 0, void 0, void 0, function* () {
    const filter = {};
    if (typeof query.status === 'string' && query.status !== 'All') {
        filter.orderStatus = query.status;
    }
    if (typeof query.searchTerm === 'string' && query.searchTerm.trim()) {
        const q = query.searchTerm.trim();
        filter.$or = [
            { orderNumber: { $regex: q, $options: 'i' } },
            { customerName: { $regex: q, $options: 'i' } },
            { customerEmail: { $regex: q, $options: 'i' } },
            { customerPhone: { $regex: q, $options: 'i' } },
        ];
    }
    return order_model_1.Order.find(filter).sort('-createdAt');
});
const updateOrderStatusAdmin = (id, payload) => __awaiter(void 0, void 0, void 0, function* () {
    const order = yield order_model_1.Order.findById(id);
    if (!order) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Order not found!');
    }
    const prevStatus = order.orderStatus;
    if (payload.orderStatus && payload.orderStatus !== prevStatus) {
        order.orderStatus = payload.orderStatus;
        order.trackingSteps = buildTrackingSteps(payload.orderStatus, order.createdAt || new Date());
        if (prevStatus !== 'Cancelled' && payload.orderStatus === 'Cancelled') {
            yield adjustStockForItems(order.items, 'restore');
        }
        else if (prevStatus === 'Cancelled' &&
            payload.orderStatus !== 'Cancelled') {
            yield adjustStockForItems(order.items, 'deduct');
        }
        if (payload.orderStatus === 'Completed' &&
            order.paymentMethod === 'Cash on delivery' &&
            order.paymentStatus === 'Unpaid (COD)' &&
            !payload.paymentStatus) {
            order.paymentStatus = 'Paid';
        }
    }
    if (payload.paymentStatus) {
        order.paymentStatus = payload.paymentStatus;
    }
    yield order.save();
    return order;
});
const getAdminOverviewAnalytics = () => __awaiter(void 0, void 0, void 0, function* () {
    const [orders, products, categories, brands, usersCount] = yield Promise.all([
        order_model_1.Order.find().sort('-createdAt'),
        product_model_1.Product.find({ isDeleted: false }),
        category_model_1.Category.find({ isDeleted: false }),
        brand_model_1.Brand.find({ isDeleted: false }),
        user_model_1.User.countDocuments({ isDeleted: false }),
    ]);
    const validOrders = orders.filter((o) => o.orderStatus !== 'Cancelled');
    const totalRevenue = validOrders.reduce((s, o) => s + o.totalAmount, 0);
    return {
        stats: {
            totalRevenue,
            totalOrders: orders.length,
            pendingOrders: orders.filter((o) => o.orderStatus === 'Pending' || o.orderStatus === 'Processing').length,
            totalProducts: products.length,
            totalCategories: categories.length,
            totalBrands: brands.length,
            totalUsers: usersCount,
        },
        recentOrders: orders.slice(0, 5),
        lowStockProducts: products
            .filter((p) => p.stock <= 8)
            .sort((a, b) => a.stock - b.stock)
            .slice(0, 5),
    };
});
exports.OrderServices = {
    sendCheckoutOtp,
    verifyCheckoutOtp,
    createOrder,
    getMyOrders,
    cancelMyOrder,
    trackOrder,
    getAllOrdersAdmin,
    updateOrderStatusAdmin,
    getAdminOverviewAnalytics,
};
