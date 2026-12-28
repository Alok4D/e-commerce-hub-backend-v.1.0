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
const DEFAULT_FOOTER = {
    newsletterTitle: 'Join our newsletter & 10% Off',
    newsletterSubtitle: 'Sign up for our newsletter to get up-to-date from us',
    appDesc: 'Elehaus App is now available on App Store & Google Play. Get it now.',
    contactEmail: 'demo@example.com',
    contactAddressLine1: 'Your address goes here.',
    contactAddressLine2: '123, Address.',
    contactPhones: ['+ 0 123 456 789', '+ 0 129 456 789'],
    copyrightBrand: 'Electro',
};
const getOrCreateSettings = () => __awaiter(void 0, void 0, void 0, function* () {
    let setting = yield storefrontSetting_model_1.StorefrontSetting.findOne({ key: 'default' });
    if (!setting) {
        setting = yield storefrontSetting_model_1.StorefrontSetting.create({
            key: 'default',
            heroVariant: 'home2',
            productCardVariant: 'elehaus',
            footer: DEFAULT_FOOTER,
        });
    }
    return setting;
});
const getHomeStorefrontData = () => __awaiter(void 0, void 0, void 0, function* () {
    const [banners, setting, categories, brands, publishedProducts] = yield Promise.all([
        storefrontBanner_model_1.StorefrontBanner.find({ isActive: true }).sort({ sortOrder: 1 }),
        getOrCreateSettings(),
        category_model_1.Category.find({ isDeleted: false }).sort({ sortOrder: 1 }),
        brand_model_1.Brand.find({ isDeleted: false, isActive: true }).sort({
            sortOrder: 1,
            createdAt: 1,
        }),
        product_model_1.Product.find({ isDeleted: false, status: 'published' })
            .populate('category', 'name slug')
            .populate('brand', 'name slug logo')
            .populate('vendor', 'shopName shopSlug verifiedBadge')
            .sort('-popularity'),
    ]);
    const bySection = (key) => publishedProducts
        .filter((p) => p.homeSections.includes(key))
        .sort((a, b) => {
        var _a, _b, _c, _d;
        const ordA = (_b = (_a = a.sectionOrder) === null || _a === void 0 ? void 0 : _a[key]) !== null && _b !== void 0 ? _b : 9999;
        const ordB = (_d = (_c = b.sectionOrder) === null || _c === void 0 ? void 0 : _c[key]) !== null && _d !== void 0 ? _d : 9999;
        if (ordA !== ordB)
            return ordA - ordB;
        return (b.popularity || 0) - (a.popularity || 0);
    });
    const digicBrands = brands.filter((b) => b.brandGroup !== 'elehaus');
    const elehausBrands = brands.filter((b) => b.brandGroup === 'elehaus' || b.brandGroup === 'both');
    const footer = Object.assign(Object.assign({}, DEFAULT_FOOTER), (setting.footer
        ? {
            newsletterTitle: setting.footer.newsletterTitle || DEFAULT_FOOTER.newsletterTitle,
            newsletterSubtitle: setting.footer.newsletterSubtitle ||
                DEFAULT_FOOTER.newsletterSubtitle,
            appDesc: setting.footer.appDesc || DEFAULT_FOOTER.appDesc,
            contactEmail: setting.footer.contactEmail || DEFAULT_FOOTER.contactEmail,
            contactAddressLine1: setting.footer.contactAddressLine1 ||
                DEFAULT_FOOTER.contactAddressLine1,
            contactAddressLine2: setting.footer.contactAddressLine2 ||
                DEFAULT_FOOTER.contactAddressLine2,
            contactPhones: setting.footer.contactPhones &&
                setting.footer.contactPhones.length > 0
                ? setting.footer.contactPhones
                : DEFAULT_FOOTER.contactPhones,
            copyrightBrand: setting.footer.copyrightBrand || DEFAULT_FOOTER.copyrightBrand,
        }
        : {}));
    return {
        banners,
        elehausPromoBanners: banners.filter((b) => b.slot === 'elehaus-promo-3'),
        elehausDualPromoBanners: banners.filter((b) => b.slot === 'elehaus-promo-2'),
        settings: {
            heroVariant: setting.heroVariant,
            productCardVariant: setting.productCardVariant || 'elehaus',
            footer,
        },
        categories,
        brands: digicBrands,
        elehausBrands,
        sections: {
            deals: bySection('deals'),
            latest: bySection('latest'),
            topRating: bySection('top-rating'),
            bestSelling: bySection('best-selling'),
            laptops: bySection('laptops'),
            mobiles: bySection('mobiles'),
            tvTheater: bySection('tv-theater'),
            hotAccessories: bySection('hot-accessories'),
            elehausDailyDeals: bySection('elehaus-daily-deals'),
            elehausDailyTabs: {
                audioVideo: bySection('elehaus-daily-audio'),
                gaming: bySection('elehaus-daily-gaming'),
                headphone: bySection('elehaus-daily-headphone'),
            },
            elehausBestsellerTabs: {
                audioVideo: bySection('elehaus-bestseller-audio'),
                gaming: bySection('elehaus-bestseller-gaming'),
                headphone: bySection('elehaus-bestseller-headphone'),
            },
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
            footer: setting.footer || DEFAULT_FOOTER,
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
    if (payload.footer) {
        for (const [k, v] of Object.entries(payload.footer)) {
            if (v !== undefined) {
                updateFields[`footer.${k}`] = v;
            }
        }
    }
    const updated = yield storefrontSetting_model_1.StorefrontSetting.findOneAndUpdate({ key: 'default' }, { $set: updateFields }, { upsert: true, new: true, runValidators: true });
    return {
        heroVariant: updated.heroVariant,
        productCardVariant: updated.productCardVariant || 'elehaus',
        footer: updated.footer || DEFAULT_FOOTER,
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
