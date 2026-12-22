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
exports.ProductServices = void 0;
const http_status_1 = __importDefault(require("http-status"));
const mongoose_1 = require("mongoose");
const config_1 = __importDefault(require("../../config"));
const AppError_1 = __importDefault(require("../../errors/AppError"));
const brand_model_1 = require("../Brand/brand.model");
const category_model_1 = require("../Category/category.model");
const vendor_model_1 = require("../Vendor/vendor.model");
const product_model_1 = require("./product.model");
const toSlug = (val) => val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
function computePricingFields(regularPrice, salePrice, stock = 0) {
    const validSale = typeof salePrice === 'number' && salePrice > 0 && salePrice < regularPrice
        ? salePrice
        : undefined;
    const effectivePrice = validSale !== null && validSale !== void 0 ? validSale : regularPrice;
    const discountBadge = validSale
        ? `-${Math.round(((regularPrice - validSale) / regularPrice) * 100)}%`
        : '';
    return {
        salePrice: validSale,
        effectivePrice,
        discountBadge,
        outOfStock: stock <= 0,
    };
}
const getAllProductsFromDB = (query) => __awaiter(void 0, void 0, void 0, function* () {
    const filter = { isDeleted: false };
    if (query.status === 'published' ||
        query.status === 'draft' ||
        query.status === 'pending_approval' ||
        query.status === 'rejected') {
        filter.status = query.status;
    }
    else if (query.includeDrafts !== 'true') {
        filter.status = 'published';
    }
    if (typeof query.vendorSlug === 'string' && query.vendorSlug.trim()) {
        filter.vendorSlug = query.vendorSlug.trim().toLowerCase();
    }
    if (typeof query.searchTerm === 'string' && query.searchTerm.trim()) {
        const term = query.searchTerm.trim();
        filter.$or = [
            { title: { $regex: term, $options: 'i' } },
            { sku: { $regex: term, $options: 'i' } },
            { subcategory: { $regex: term, $options: 'i' } },
            { tags: { $elemMatch: { $regex: term, $options: 'i' } } },
        ];
    }
    if (typeof query.category === 'string' && query.category !== 'All') {
        const rawCat = query.category.trim();
        if (mongoose_1.Types.ObjectId.isValid(rawCat)) {
            filter.category = rawCat;
        }
        else {
            const catDoc = yield category_model_1.Category.findOne({
                $or: [
                    { slug: rawCat.toLowerCase() },
                    { name: { $regex: rawCat, $options: 'i' } },
                ],
                isDeleted: false,
            });
            if (catDoc) {
                filter.category = catDoc._id;
            }
            else {
                return {
                    meta: { page: 1, limit: 12, total: 0, totalPages: 1 },
                    data: [],
                };
            }
        }
    }
    if (typeof query.brand === 'string' && query.brand !== 'All') {
        const rawBrand = query.brand.trim();
        if (mongoose_1.Types.ObjectId.isValid(rawBrand)) {
            filter.brand = rawBrand;
        }
        else {
            const brandDoc = yield brand_model_1.Brand.findOne({
                $or: [
                    { slug: rawBrand.toLowerCase() },
                    { name: { $regex: rawBrand, $options: 'i' } },
                ],
                isDeleted: false,
            });
            if (brandDoc) {
                filter.brand = brandDoc._id;
            }
            else {
                return {
                    meta: { page: 1, limit: 12, total: 0, totalPages: 1 },
                    data: [],
                };
            }
        }
    }
    if (query.minPrice || query.maxPrice) {
        filter.effectivePrice = {};
        if (query.minPrice) {
            filter.effectivePrice.$gte = Number(query.minPrice);
        }
        if (query.maxPrice) {
            filter.effectivePrice.$lte = Number(query.maxPrice);
        }
    }
    if (typeof query.warranty === 'string' && query.warranty !== 'All') {
        filter.warranty = query.warranty.trim();
    }
    if (query.moqType === '1') {
        filter.moq = 1;
    }
    else if (query.moqType === '5+') {
        filter.moq = { $gte: 5 };
    }
    else if (query.moqType === '10+') {
        filter.moq = { $gte: 10 };
    }
    else if (query.minMoq) {
        filter.moq = { $gte: Number(query.minMoq) };
    }
    if (typeof query.color === 'string' && query.color.trim()) {
        filter.colors = { $in: [new RegExp(query.color.trim(), 'i')] };
    }
    if (query.minRating) {
        filter.rating = { $gte: Number(query.minRating) };
    }
    if (typeof query.homeSection === 'string' && query.homeSection.trim()) {
        filter.homeSections = query.homeSection.trim();
    }
    let sortExpr = '-createdAt';
    if (query.sort === 'popularity')
        sortExpr = '-popularity';
    else if (query.sort === 'rating')
        sortExpr = '-rating';
    else if (query.sort === 'price-asc')
        sortExpr = 'effectivePrice';
    else if (query.sort === 'price-desc')
        sortExpr = '-effectivePrice';
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(query.limit) || 12));
    const skip = (page - 1) * limit;
    const [data, total] = yield Promise.all([
        product_model_1.Product.find(filter)
            .populate('category', 'name slug image')
            .populate('brand', 'name slug logo')
            .populate('vendor', 'shopName shopSlug verifiedBadge')
            .sort(sortExpr)
            .skip(skip)
            .limit(limit),
        product_model_1.Product.countDocuments(filter),
    ]);
    return {
        meta: {
            page,
            limit,
            total,
            totalPages: Math.max(1, Math.ceil(total / limit)),
        },
        data,
    };
});
const getVendorProductsFromDB = (userId, query) => __awaiter(void 0, void 0, void 0, function* () {
    const vendor = yield vendor_model_1.VendorProfile.findOne({ user: userId });
    if (!vendor) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Vendor store profile not found.');
    }
    const filter = {
        isDeleted: false,
        vendor: vendor._id,
    };
    if (query.status === 'published' ||
        query.status === 'pending_approval' ||
        query.status === 'rejected' ||
        query.status === 'draft') {
        filter.status = query.status;
    }
    if (typeof query.searchTerm === 'string' && query.searchTerm.trim()) {
        const term = query.searchTerm.trim();
        filter.$or = [
            { title: { $regex: term, $options: 'i' } },
            { sku: { $regex: term, $options: 'i' } },
        ];
    }
    const data = yield product_model_1.Product.find(filter)
        .populate('category', 'name slug image')
        .populate('brand', 'name slug logo')
        .sort('-createdAt');
    return { vendor, data };
});
const getProductBySlug = (slugOrId) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const queryFilter = mongoose_1.Types.ObjectId.isValid(slugOrId)
        ? { _id: slugOrId, isDeleted: false }
        : { slug: slugOrId.toLowerCase(), isDeleted: false };
    const product = yield product_model_1.Product.findOne(queryFilter)
        .populate('category', 'name slug image subcategories')
        .populate('brand', 'name slug logo')
        .populate('vendor', 'shopName shopSlug shopLogo verifiedBadge');
    if (!product) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Product not found!');
    }
    const relatedFilter = {
        _id: { $ne: product._id },
        isDeleted: false,
        status: 'published',
    };
    if ((_a = product.category) === null || _a === void 0 ? void 0 : _a._id) {
        relatedFilter.category = product.category._id;
    }
    const related = yield product_model_1.Product.find(relatedFilter)
        .populate('category', 'name slug')
        .populate('brand', 'name slug')
        .limit(4);
    return {
        product,
        related,
    };
});
const createProduct = (payload, actor) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const title = String(payload.title || '').trim();
    const slug = payload.slug
        ? toSlug(String(payload.slug))
        : `${toSlug(title)}-${Date.now().toString().slice(-4)}`;
    const skuExists = yield product_model_1.Product.findOne({ sku: payload.sku, isDeleted: false });
    if (skuExists) {
        throw new AppError_1.default(http_status_1.default.CONFLICT, 'A product with this SKU already exists!');
    }
    let vendorOverrides = {};
    if ((actor === null || actor === void 0 ? void 0 : actor.role) === 'vendor') {
        const vendor = yield vendor_model_1.VendorProfile.findOne({ user: actor.userId });
        if (!vendor) {
            throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Vendor store not found.');
        }
        if (vendor.status !== 'approved') {
            throw new AppError_1.default(http_status_1.default.FORBIDDEN, 'Your store must be approved by Admin before adding products.');
        }
        vendorOverrides = {
            vendor: vendor._id,
            ownerUser: vendor.user,
            sellerName: vendor.shopName,
            vendorSlug: vendor.shopSlug,
            verifiedSeller: vendor.verifiedBadge,
            status: payload.status === 'draft' ? 'draft' : 'pending_approval',
            rejectionReason: '',
        };
    }
    const regularPrice = Number(payload.regularPrice);
    const salePrice = payload.salePrice ? Number(payload.salePrice) : undefined;
    const stock = Number((_a = payload.stock) !== null && _a !== void 0 ? _a : 0);
    const computed = computePricingFields(regularPrice, salePrice, stock);
    const frontImage = String(payload.frontImage);
    const backImage = String(payload.backImage || frontImage);
    const images = Array.isArray(payload.images) && payload.images.length > 0
        ? payload.images
        : [frontImage, backImage];
    const created = yield product_model_1.Product.create(Object.assign(Object.assign(Object.assign(Object.assign({}, payload), vendorOverrides), { slug,
        backImage,
        images }), computed));
    return created.populate([
        { path: 'category', select: 'name slug' },
        { path: 'brand', select: 'name slug' },
        { path: 'vendor', select: 'shopName shopSlug verifiedBadge' },
    ]);
});
const updateProduct = (id, payload, actor) => __awaiter(void 0, void 0, void 0, function* () {
    const existing = yield product_model_1.Product.findOne({ _id: id, isDeleted: false });
    if (!existing) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Product not found!');
    }
    let vendorOverrides = {};
    if ((actor === null || actor === void 0 ? void 0 : actor.role) === 'vendor') {
        if (String(existing.ownerUser) !== actor.userId) {
            throw new AppError_1.default(http_status_1.default.FORBIDDEN, 'You can only edit products from your own store.');
        }
        const vendor = yield vendor_model_1.VendorProfile.findOne({ user: actor.userId });
        if (!vendor || vendor.status !== 'approved') {
            throw new AppError_1.default(http_status_1.default.FORBIDDEN, 'Your vendor store is not active for product edits.');
        }
        vendorOverrides = {
            sellerName: vendor.shopName,
            vendorSlug: vendor.shopSlug,
            verifiedSeller: vendor.verifiedBadge,
            status: payload.status === 'draft' ? 'draft' : 'pending_approval',
            rejectionReason: '',
        };
    }
    const regularPrice = payload.regularPrice !== undefined
        ? Number(payload.regularPrice)
        : existing.regularPrice;
    const salePrice = payload.salePrice === null
        ? undefined
        : payload.salePrice !== undefined
            ? Number(payload.salePrice)
            : existing.salePrice;
    const stock = payload.stock !== undefined ? Number(payload.stock) : existing.stock;
    const computed = computePricingFields(regularPrice, salePrice, stock);
    const updateData = Object.assign(Object.assign(Object.assign({}, payload), vendorOverrides), computed);
    if (updateData.slug) {
        updateData.slug = toSlug(String(updateData.slug));
    }
    return product_model_1.Product.findByIdAndUpdate(id, updateData, {
        new: true,
        runValidators: true,
    })
        .populate('category', 'name slug')
        .populate('brand', 'name slug')
        .populate('vendor', 'shopName shopSlug verifiedBadge');
});
const approveOrRejectProduct = (id, status, rejectionReason) => __awaiter(void 0, void 0, void 0, function* () {
    const existing = yield product_model_1.Product.findOne({ _id: id, isDeleted: false });
    if (!existing) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Product not found!');
    }
    return product_model_1.Product.findByIdAndUpdate(id, {
        $set: {
            status,
            rejectionReason: status === 'rejected' ? rejectionReason || '' : '',
        },
    }, { new: true, runValidators: true })
        .populate('category', 'name slug')
        .populate('brand', 'name slug')
        .populate('vendor', 'shopName shopSlug verifiedBadge');
});
const deleteProduct = (id, actor) => __awaiter(void 0, void 0, void 0, function* () {
    const existing = yield product_model_1.Product.findOne({ _id: id, isDeleted: false });
    if (!existing) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Product not found!');
    }
    if ((actor === null || actor === void 0 ? void 0 : actor.role) === 'vendor' && String(existing.ownerUser) !== actor.userId) {
        throw new AppError_1.default(http_status_1.default.FORBIDDEN, 'You can only delete products from your own store.');
    }
    return product_model_1.Product.findByIdAndUpdate(id, { isDeleted: true }, { new: true });
});
function detectKeywordsWithGemini(file) {
    return __awaiter(this, void 0, void 0, function* () {
        var _a, _b, _c, _d, _e, _f;
        if (!config_1.default.gemini.api_key)
            return '';
        try {
            const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${config_1.default.gemini.model}:generateContent?key=${config_1.default.gemini.api_key}`;
            const res = yield fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [
                        {
                            parts: [
                                {
                                    text: 'Identify the main electronics/gadget category or product keyword in 1-2 lowercase words (e.g. headphone, smartphone, laptop, charger, speaker, tv, camera, watch). Return only the keyword.',
                                },
                                {
                                    inlineData: {
                                        mimeType: file.mimetype,
                                        data: file.buffer.toString('base64'),
                                    },
                                },
                            ],
                        },
                    ],
                }),
            });
            if (!res.ok)
                return '';
            const json = (yield res.json());
            return (((_f = (_e = (_d = (_c = (_b = (_a = json.candidates) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.content) === null || _c === void 0 ? void 0 : _c.parts) === null || _d === void 0 ? void 0 : _d[0]) === null || _e === void 0 ? void 0 : _e.text) === null || _f === void 0 ? void 0 : _f.trim().toLowerCase()) ||
                '');
        }
        catch (_g) {
            return '';
        }
    });
}
const imageSearchProducts = (file, keyword) => __awaiter(void 0, void 0, void 0, function* () {
    let detected = (keyword || '').trim().toLowerCase();
    if (!detected && file) {
        detected = yield detectKeywordsWithGemini(file);
        if (!detected) {
            const name = file.originalname.toLowerCase();
            if (name.includes('phone') || name.includes('mobile')) {
                detected = 'smartphone';
            }
            else if (name.includes('head') || name.includes('ear')) {
                detected = 'headphone';
            }
            else if (name.includes('lap') || name.includes('note')) {
                detected = 'notebook';
            }
            else if (name.includes('charg') || name.includes('bag')) {
                detected = 'charger';
            }
            else if (name.includes('tv') || name.includes('roku')) {
                detected = '4k';
            }
        }
    }
    const filter = {
        isDeleted: false,
        status: 'published',
    };
    if (detected) {
        filter.$or = [
            { title: { $regex: detected, $options: 'i' } },
            { subcategory: { $regex: detected, $options: 'i' } },
            { tags: { $elemMatch: { $regex: detected, $options: 'i' } } },
        ];
    }
    const matches = yield product_model_1.Product.find(filter)
        .populate('category', 'name slug')
        .populate('brand', 'name slug')
        .sort('-popularity')
        .limit(8);
    if (matches.length === 0) {
        const fallback = yield product_model_1.Product.find({
            isDeleted: false,
            status: 'published',
        })
            .populate('category', 'name slug')
            .populate('brand', 'name slug')
            .sort('-popularity')
            .limit(4);
        return { detectedKeyword: detected || 'electronics', matches: fallback };
    }
    return { detectedKeyword: detected || 'electronics', matches };
});
exports.ProductServices = {
    getAllProductsFromDB,
    getVendorProductsFromDB,
    getProductBySlug,
    createProduct,
    updateProduct,
    approveOrRejectProduct,
    deleteProduct,
    imageSearchProducts,
};
