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
const AppError_1 = __importDefault(require("../../errors/AppError"));
const getHomeStorefrontData = () => __awaiter(void 0, void 0, void 0, function* () {
    const [banners, categories, brands, publishedProducts] = yield Promise.all([
        storefrontBanner_model_1.StorefrontBanner.find({ isActive: true }).sort({ sortOrder: 1 }),
        category_model_1.Category.find({ isDeleted: false }).sort({ sortOrder: 1 }),
        brand_model_1.Brand.find({ isDeleted: false, isActive: true }).sort({ createdAt: 1 }),
        product_model_1.Product.find({ isDeleted: false, status: 'published' })
            .populate('category', 'name slug')
            .populate('brand', 'name slug logo')
            .sort('-popularity'),
    ]);
    const bySection = (key) => publishedProducts.filter((p) => p.homeSections.includes(key));
    return {
        banners,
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
exports.StorefrontServices = {
    getHomeStorefrontData,
    updateBanner,
};
