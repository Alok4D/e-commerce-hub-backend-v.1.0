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
exports.BrandServices = void 0;
const http_status_1 = __importDefault(require("http-status"));
const AppError_1 = __importDefault(require("../../errors/AppError"));
const brand_model_1 = require("./brand.model");
const toSlug = (val) => val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
const getAllBrands = (query) => __awaiter(void 0, void 0, void 0, function* () {
    const filter = { isDeleted: false };
    if (query.isActive === 'true')
        filter.isActive = true;
    return brand_model_1.Brand.find(filter).sort({ createdAt: 1 });
});
const createBrand = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const slug = payload.slug ? toSlug(payload.slug) : toSlug(payload.name || '');
    const exists = yield brand_model_1.Brand.findOne({ slug, isDeleted: false });
    if (exists) {
        throw new AppError_1.default(http_status_1.default.CONFLICT, 'A brand with this slug already exists!');
    }
    return brand_model_1.Brand.create(Object.assign(Object.assign({}, payload), { slug }));
});
const updateBrand = (id, payload) => __awaiter(void 0, void 0, void 0, function* () {
    const existing = yield brand_model_1.Brand.findOne({ _id: id, isDeleted: false });
    if (!existing) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Brand not found!');
    }
    const updateData = Object.assign({}, payload);
    if (updateData.slug)
        updateData.slug = toSlug(updateData.slug);
    return brand_model_1.Brand.findByIdAndUpdate(id, updateData, {
        new: true,
        runValidators: true,
    });
});
const deleteBrand = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const existing = yield brand_model_1.Brand.findOne({ _id: id, isDeleted: false });
    if (!existing) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Brand not found!');
    }
    return brand_model_1.Brand.findByIdAndUpdate(id, { isDeleted: true }, { new: true });
});
exports.BrandServices = {
    getAllBrands,
    createBrand,
    updateBrand,
    deleteBrand,
};
