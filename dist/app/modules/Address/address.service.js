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
exports.AddressServices = void 0;
const http_status_1 = __importDefault(require("http-status"));
const AppError_1 = __importDefault(require("../../errors/AppError"));
const address_model_1 = require("./address.model");
const getMyAddresses = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    return address_model_1.Address.find({ user: userId }).sort({ isDefault: -1, createdAt: -1 });
});
const createAddress = (userId, payload) => __awaiter(void 0, void 0, void 0, function* () {
    const existingCount = yield address_model_1.Address.countDocuments({ user: userId });
    const shouldBeDefault = existingCount === 0 || Boolean(payload.isDefault);
    if (shouldBeDefault) {
        yield address_model_1.Address.updateMany({ user: userId }, { isDefault: false });
    }
    return address_model_1.Address.create(Object.assign(Object.assign({}, payload), { user: userId, isDefault: shouldBeDefault }));
});
const updateAddress = (userId, addressId, payload) => __awaiter(void 0, void 0, void 0, function* () {
    const existing = yield address_model_1.Address.findOne({ _id: addressId, user: userId });
    if (!existing) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Shipping address not found!');
    }
    if (payload.isDefault) {
        yield address_model_1.Address.updateMany({ user: userId }, { isDefault: false });
    }
    return address_model_1.Address.findByIdAndUpdate(addressId, payload, {
        new: true,
        runValidators: true,
    });
});
const setDefaultAddress = (userId, addressId) => __awaiter(void 0, void 0, void 0, function* () {
    const existing = yield address_model_1.Address.findOne({ _id: addressId, user: userId });
    if (!existing) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Shipping address not found!');
    }
    yield address_model_1.Address.updateMany({ user: userId }, { isDefault: false });
    return address_model_1.Address.findByIdAndUpdate(addressId, { isDefault: true }, { new: true });
});
const deleteAddress = (userId, addressId) => __awaiter(void 0, void 0, void 0, function* () {
    const existing = yield address_model_1.Address.findOneAndDelete({
        _id: addressId,
        user: userId,
    });
    if (!existing) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Shipping address not found!');
    }
    if (existing.isDefault) {
        const fallback = yield address_model_1.Address.findOne({ user: userId }).sort({
            createdAt: -1,
        });
        if (fallback) {
            yield address_model_1.Address.findByIdAndUpdate(fallback._id, { isDefault: true });
        }
    }
    return existing;
});
exports.AddressServices = {
    getMyAddresses,
    createAddress,
    updateAddress,
    setDefaultAddress,
    deleteAddress,
};
