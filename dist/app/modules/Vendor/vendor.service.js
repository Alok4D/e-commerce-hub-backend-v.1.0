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
exports.VendorServices = void 0;
exports.slugifyShopName = slugifyShopName;
exports.generateUniqueShopSlug = generateUniqueShopSlug;
exports.computeAvailableBalance = computeAvailableBalance;
const http_status_1 = __importDefault(require("http-status"));
const AppError_1 = __importDefault(require("../../errors/AppError"));
const order_model_1 = require("../Order/order.model");
const product_model_1 = require("../Product/product.model");
const review_model_1 = require("../Review/review.model");
const vendor_model_1 = require("./vendor.model");
function slugifyShopName(name) {
    return name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
}
function generateUniqueShopSlug(shopName) {
    return __awaiter(this, void 0, void 0, function* () {
        const base = slugifyShopName(shopName) || `store-${Date.now().toString(36)}`;
        let candidate = base;
        let counter = 1;
        while (yield vendor_model_1.VendorProfile.exists({ shopSlug: candidate })) {
            candidate = `${base}-${counter}`;
            counter += 1;
        }
        return candidate;
    });
}
function computeAvailableBalance(vendor) {
    const earned = Number(vendor.totalEarned || 0);
    const withdrawn = Number(vendor.totalWithdrawn || 0);
    const pending = Number(vendor.pendingPayout || 0);
    return Math.max(0, Math.round((earned - withdrawn - pending) * 100) / 100);
}
const getMyVendorProfile = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const vendor = yield vendor_model_1.VendorProfile.findOne({ user: userId }).populate('user', 'name email phone avatar status');
    if (!vendor) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Vendor store profile not found.');
    }
    return Object.assign(Object.assign({}, vendor.toObject()), { availableBalance: computeAvailableBalance(vendor) });
});
const updateMyVendorProfile = (userId, payload) => __awaiter(void 0, void 0, void 0, function* () {
    const vendor = yield vendor_model_1.VendorProfile.findOne({ user: userId });
    if (!vendor) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Vendor store profile not found.');
    }
    const updateFields = {};
    if (payload.shopName !== undefined)
        updateFields.shopName = payload.shopName;
    if (payload.shopLogo !== undefined)
        updateFields.shopLogo = payload.shopLogo;
    if (payload.shopBanner !== undefined)
        updateFields.shopBanner = payload.shopBanner;
    if (payload.description !== undefined)
        updateFields.description = payload.description;
    if (payload.businessPhone !== undefined)
        updateFields.businessPhone = payload.businessPhone;
    if (payload.businessAddress !== undefined)
        updateFields.businessAddress = payload.businessAddress;
    if (payload.payoutMethod !== undefined)
        updateFields.payoutMethod = payload.payoutMethod;
    if (payload.payoutAccount !== undefined)
        updateFields.payoutAccount = payload.payoutAccount;
    const updated = yield vendor_model_1.VendorProfile.findByIdAndUpdate(vendor._id, { $set: updateFields }, { new: true, runValidators: true });
    if (payload.shopName && updated) {
        yield product_model_1.Product.updateMany({ vendor: vendor._id }, { $set: { sellerName: updated.shopName } });
    }
    return updated
        ? Object.assign(Object.assign({}, updated.toObject()), { availableBalance: computeAvailableBalance(updated) }) : null;
});
const getMyVendorAnalytics = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const vendor = yield vendor_model_1.VendorProfile.findOne({ user: userId });
    if (!vendor) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Vendor store profile not found.');
    }
    const [products, orders, reviews] = yield Promise.all([
        product_model_1.Product.find({ vendor: vendor._id, isDeleted: false }),
        order_model_1.Order.find({ 'items.vendor': vendor._id }).sort('-createdAt'),
        product_model_1.Product.find({ vendor: vendor._id, isDeleted: false })
            .select('_id')
            .then((prods) => review_model_1.Review.find({ product: { $in: prods.map((p) => p._id) } })),
    ]);
    let grossSales = 0;
    let totalCommission = 0;
    let pendingOrders = 0;
    const recentOrders = [];
    for (const order of orders) {
        const myItems = order.items.filter((it) => String(it.vendor) === String(vendor._id));
        const mySubtotal = myItems.reduce((sum, it) => sum + it.price * it.qty, 0);
        const myCommission = myItems.reduce((sum, it) => sum + Number(it.commissionAmount || 0), 0);
        const hasPending = myItems.some((it) => it.itemStatus === 'Pending' || it.itemStatus === 'Processing');
        if (order.orderStatus !== 'Cancelled') {
            grossSales += mySubtotal;
            totalCommission += myCommission;
            if (hasPending)
                pendingOrders += 1;
        }
        if (recentOrders.length < 5) {
            recentOrders.push({
                _id: order._id,
                orderNumber: order.orderNumber,
                customerName: order.customerName,
                totalAmount: Math.round(mySubtotal * 100) / 100,
                orderStatus: order.orderStatus,
                paymentStatus: order.paymentStatus,
                createdAt: order.createdAt,
                itemsCount: myItems.reduce((s, i) => s + i.qty, 0),
            });
        }
    }
    return {
        vendor: Object.assign(Object.assign({}, vendor.toObject()), { availableBalance: computeAvailableBalance(vendor) }),
        stats: {
            grossSales: Math.round(grossSales * 100) / 100,
            totalCommission: Math.round(totalCommission * 100) / 100,
            totalEarned: vendor.totalEarned,
            totalWithdrawn: vendor.totalWithdrawn,
            pendingPayout: vendor.pendingPayout,
            availableBalance: computeAvailableBalance(vendor),
            totalOrders: orders.length,
            pendingOrders,
            totalProducts: products.length,
            publishedProducts: products.filter((p) => p.status === 'published').length,
            pendingApprovalProducts: products.filter((p) => p.status === 'pending_approval').length,
            rejectedProducts: products.filter((p) => p.status === 'rejected').length,
            reviewsCount: reviews.length,
        },
        lowStockProducts: products
            .filter((p) => p.stock <= 8)
            .sort((a, b) => a.stock - b.stock)
            .slice(0, 5),
        recentOrders,
    };
});
const getMyPayouts = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const vendor = yield vendor_model_1.VendorProfile.findOne({ user: userId });
    if (!vendor) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Vendor store profile not found.');
    }
    const payouts = yield vendor_model_1.PayoutRequest.find({ vendor: vendor._id }).sort('-createdAt');
    return {
        wallet: {
            totalEarned: vendor.totalEarned,
            totalWithdrawn: vendor.totalWithdrawn,
            pendingPayout: vendor.pendingPayout,
            availableBalance: computeAvailableBalance(vendor),
            commissionRate: vendor.commissionRate,
            payoutMethod: vendor.payoutMethod,
            payoutAccount: vendor.payoutAccount,
        },
        payouts,
    };
});
const requestPayout = (userId, payload) => __awaiter(void 0, void 0, void 0, function* () {
    const vendor = yield vendor_model_1.VendorProfile.findOne({ user: userId });
    if (!vendor) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Vendor store profile not found.');
    }
    if (vendor.status !== 'approved') {
        throw new AppError_1.default(http_status_1.default.FORBIDDEN, 'Your vendor store must be approved before requesting payouts.');
    }
    const available = computeAvailableBalance(vendor);
    if (payload.amount > available) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, `Insufficient available balance ($${available.toFixed(2)}).`);
    }
    const method = payload.payoutMethod || vendor.payoutMethod || 'bKash';
    const account = (payload.payoutAccount || vendor.payoutAccount || '').trim();
    if (!account) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, 'Please enter a valid payout account number/details.');
    }
    yield vendor_model_1.VendorProfile.findByIdAndUpdate(vendor._id, {
        $inc: { pendingPayout: payload.amount },
        $set: { payoutMethod: method, payoutAccount: account },
    });
    return vendor_model_1.PayoutRequest.create({
        vendor: vendor._id,
        user: vendor.user,
        amount: payload.amount,
        payoutMethod: method,
        payoutAccount: account,
        status: 'pending',
    });
});
const getPublicStoreBySlug = (slug, query) => __awaiter(void 0, void 0, void 0, function* () {
    const vendor = yield vendor_model_1.VendorProfile.findOne({
        shopSlug: slug.toLowerCase().trim(),
        status: 'approved',
    });
    if (!vendor) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Store not found or not currently active.');
    }
    const prodFilter = {
        vendor: vendor._id,
        status: 'published',
        isDeleted: false,
    };
    if (typeof query.searchTerm === 'string' && query.searchTerm.trim()) {
        prodFilter.title = { $regex: query.searchTerm.trim(), $options: 'i' };
    }
    const products = yield product_model_1.Product.find(prodFilter)
        .populate('category', 'name slug')
        .populate('brand', 'name slug logo')
        .sort('-createdAt');
    const avgRating = products.length > 0
        ? Math.round((products.reduce((s, p) => s + Number(p.rating || 5), 0) /
            products.length) *
            10) / 10
        : 5;
    return {
        store: {
            _id: vendor._id,
            shopName: vendor.shopName,
            shopSlug: vendor.shopSlug,
            shopLogo: vendor.shopLogo,
            shopBanner: vendor.shopBanner,
            description: vendor.description,
            businessPhone: vendor.businessPhone,
            businessAddress: vendor.businessAddress,
            verifiedBadge: vendor.verifiedBadge,
            createdAt: vendor.createdAt,
            totalProducts: products.length,
            avgRating,
        },
        products,
    };
});
// Admin methods
const getAllVendorsAdmin = (statusFilter) => __awaiter(void 0, void 0, void 0, function* () {
    const filter = {};
    if (statusFilter && statusFilter !== 'All') {
        filter.status = statusFilter;
    }
    const vendors = yield vendor_model_1.VendorProfile.find(filter)
        .populate('user', 'name email phone avatar status createdAt')
        .sort('-createdAt');
    const productCounts = yield product_model_1.Product.aggregate([
        { $match: { isDeleted: false, vendor: { $ne: null } } },
        { $group: { _id: '$vendor', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(productCounts.map((c) => [String(c._id), Number(c.count)]));
    return vendors.map((v) => (Object.assign(Object.assign({}, v.toObject()), { productsCount: countMap.get(String(v._id)) || 0, availableBalance: computeAvailableBalance(v) })));
});
const adminUpdateVendor = (vendorId, payload) => __awaiter(void 0, void 0, void 0, function* () {
    const vendor = yield vendor_model_1.VendorProfile.findById(vendorId);
    if (!vendor) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Vendor store not found!');
    }
    const updateFields = {};
    if (payload.status !== undefined)
        updateFields.status = payload.status;
    if (payload.rejectionReason !== undefined) {
        updateFields.rejectionReason = payload.rejectionReason;
    }
    if (payload.verifiedBadge !== undefined) {
        updateFields.verifiedBadge = payload.verifiedBadge;
    }
    if (payload.commissionRate !== undefined) {
        updateFields.commissionRate = payload.commissionRate;
    }
    const updated = yield vendor_model_1.VendorProfile.findByIdAndUpdate(vendorId, { $set: updateFields }, { new: true, runValidators: true }).populate('user', 'name email phone avatar status');
    if (payload.verifiedBadge !== undefined && updated) {
        yield product_model_1.Product.updateMany({ vendor: vendor._id }, { $set: { verifiedSeller: updated.verifiedBadge } });
    }
    return updated;
});
const getAllPayoutsAdmin = () => __awaiter(void 0, void 0, void 0, function* () {
    return vendor_model_1.PayoutRequest.find()
        .populate('vendor', 'shopName shopSlug verifiedBadge commissionRate')
        .populate('user', 'name email')
        .sort('-createdAt');
});
const adminProcessPayout = (payoutId, payload) => __awaiter(void 0, void 0, void 0, function* () {
    const payout = yield vendor_model_1.PayoutRequest.findById(payoutId);
    if (!payout) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Payout request not found!');
    }
    if (payout.status !== 'pending') {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, `Payout request is already marked as ${payout.status}.`);
    }
    payout.status = payload.status;
    payout.transactionRef = payload.transactionRef || '';
    payout.adminNote = payload.adminNote || '';
    payout.processedAt = new Date();
    yield payout.save();
    if (payload.status === 'paid') {
        yield vendor_model_1.VendorProfile.findByIdAndUpdate(payout.vendor, {
            $inc: {
                pendingPayout: -payout.amount,
                totalWithdrawn: payout.amount,
            },
        });
    }
    else if (payload.status === 'rejected') {
        yield vendor_model_1.VendorProfile.findByIdAndUpdate(payout.vendor, {
            $inc: {
                pendingPayout: -payout.amount,
            },
        });
    }
    return payout;
});
exports.VendorServices = {
    generateUniqueShopSlug,
    computeAvailableBalance,
    getMyVendorProfile,
    updateMyVendorProfile,
    getMyVendorAnalytics,
    getMyPayouts,
    requestPayout,
    getPublicStoreBySlug,
    getAllVendorsAdmin,
    adminUpdateVendor,
    getAllPayoutsAdmin,
    adminProcessPayout,
};
