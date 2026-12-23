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
exports.StorefrontServices = void 0;
const http_status_1 = __importDefault(require("http-status"));
const brand_model_1 = require("../Brand/brand.model");
const category_model_1 = require("../Category/category.model");
const product_model_1 = require("../Product/product.model");
const storefrontBanner_model_1 = require("./storefrontBanner.model");
const storefrontSetting_model_1 = require("./storefrontSetting.model");
const AppError_1 = __importDefault(require("../../errors/AppError"));
const getOrCreateSettings = () => __awaiter(void 0, void 0, void 0, function* () {
    let setting = yield storefrontSetting_model_1.StorefrontSetting.findOne({ key: 'default' });
    if (!setting) {
        setting = yield storefrontSetting_model_1.StorefrontSetting.create({
            key: 'default',
            heroVariant: 'home2',
            productCardVariant: 'elehaus',
        });
    }
    return setting;
});
const getHomeStorefrontData = () => __awaiter(void 0, void 0, void 0, function* () {
    const [banners, setting, categories, brands, publishedProducts] = yield Promise.all([
        storefrontBanner_model_1.StorefrontBanner.find({ isActive: true }).sort({ sortOrder: 1 }),
        getOrCreateSettings(),
        category_model_1.Category.find({ isDeleted: false }).sort({ sortOrder: 1 }),
        brand_model_1.Brand.find({ isDeleted: false, isActive: true }).sort({ createdAt: 1 }),
        product_model_1.Product.find({ isDeleted: false, status: 'published' })
            .populate('category', 'name slug')
            .populate('brand', 'name slug logo')
            .populate('vendor', 'shopName shopSlug verifiedBadge')
            .sort('-popularity'),
    ]);
    const bySection = (key) => publishedProducts.filter((p) => p.homeSections.includes(key));
    return {
        banners,
        settings: {
            heroVariant: setting.heroVariant,
            productCardVariant: setting.productCardVariant || 'elehaus',
        },
        categories,
        brands,
        sections: {
            deals: bySection('deals'),
            latest: bySection('latest'),
            topRating: bySection('top-rating'),
            bestSelling: bySection('best-selling'),
            laptops: bySection('laptops'),
            mobiles: bySection('mobiles'),
            tvTheater: bySection('tv-theater'),
            hotAccessories: bySection('hot-accessories'),
        },
    };
});
const getAdminStorefrontData = () => __awaiter(void 0, void 0, void 0, function* () {
    const [banners, setting] = yield Promise.all([
        storefrontBanner_model_1.StorefrontBanner.find().sort({ slot: 1, sortOrder: 1, createdAt: 1 }),
        getOrCreateSettings(),
    ]);
    return {
        banners,
        settings: {
            heroVariant: setting.heroVariant,
            productCardVariant: setting.productCardVariant || 'elehaus',
        },
    };
});
const updateSettings = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const updateFields = {};
    if (payload.heroVariant)
        updateFields.heroVariant = payload.heroVariant;
    if (payload.productCardVariant) {
        updateFields.productCardVariant = payload.productCardVariant;
    }
    const updated = yield storefrontSetting_model_1.StorefrontSetting.findOneAndUpdate({ key: 'default' }, { $set: updateFields }, { upsert: true, new: true, runValidators: true });
    return {
        heroVariant: updated.heroVariant,
        productCardVariant: updated.productCardVariant || 'elehaus',
    };
});
const createBanner = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const key = ((_a = payload.key) === null || _a === void 0 ? void 0 : _a.trim()) ||
        `${payload.slot || 'hero'}-${Date.now().toString(36)}`;
    return storefrontBanner_model_1.StorefrontBanner.create(Object.assign(Object.assign({}, payload), { key }));
});
const updateBanner = (id, payload) => __awaiter(void 0, void 0, void 0, function* () {
    const existing = yield storefrontBanner_model_1.StorefrontBanner.findById(id);
    if (!existing) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Storefront banner not found!');
    }
    return storefrontBanner_model_1.StorefrontBanner.findByIdAndUpdate(id, payload, {
        new: true,
        runValidators: true,
    });
});
const deleteBanner = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const existing = yield storefrontBanner_model_1.StorefrontBanner.findByIdAndDelete(id);
    if (!existing) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Storefront banner not found!');
    }
    return null;
});
exports.StorefrontServices = {
    getHomeStorefrontData,
    getAdminStorefrontData,
    updateSettings,
    createBanner,
    updateBanner,
    deleteBanner,
};
