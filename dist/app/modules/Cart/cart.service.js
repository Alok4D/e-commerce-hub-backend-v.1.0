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
exports.CartServices = void 0;
const http_status_1 = __importDefault(require("http-status"));
const mongoose_1 = require("mongoose");
const AppError_1 = __importDefault(require("../../errors/AppError"));
const product_model_1 = require("../Product/product.model");
const cart_model_1 = require("./cart.model");
const populateCart = (userId) => cart_model_1.Cart.findOne({ user: userId }).populate({
    path: 'items.product',
    select: 'title slug frontImage regularPrice salePrice effectivePrice stock outOfStock moq warranty sellerName verifiedSeller',
});
const getMyCart = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    let cart = yield populateCart(userId);
    if (!cart) {
        yield cart_model_1.Cart.create({ user: userId, items: [] });
        cart = yield populateCart(userId);
    }
    return cart;
});
const addOrUpdateCartItem = (userId, payload) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c;
    const product = yield product_model_1.Product.findOne({
        _id: payload.productId,
        isDeleted: false,
        status: 'published',
    });
    if (!product) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Product not found!');
    }
    if (product.stock <= 0 || product.outOfStock) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, 'This product is out of stock!');
    }
    const minQty = Math.max(1, product.moq || 1);
    const qty = Math.max(minQty, (_a = payload.quantity) !== null && _a !== void 0 ? _a : minQty);
    if (qty > product.stock) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, `Only ${product.stock} unit(s) available in stock!`);
    }
    let cart = yield cart_model_1.Cart.findOne({ user: userId });
    if (!cart) {
        cart = yield cart_model_1.Cart.create({ user: userId, items: [] });
    }
    const idx = cart.items.findIndex((item) => String(item.product) === payload.productId);
    if (idx > -1) {
        cart.items[idx].quantity = Math.min(product.stock, qty);
        if (payload.selectedColor !== undefined) {
            cart.items[idx].selectedColor = payload.selectedColor;
        }
        if (payload.selectedStorage !== undefined) {
            cart.items[idx].selectedStorage = payload.selectedStorage;
        }
    }
    else {
        cart.items.push({
            product: new mongoose_1.Types.ObjectId(payload.productId),
            quantity: qty,
            selectedColor: (_b = payload.selectedColor) !== null && _b !== void 0 ? _b : '',
            selectedStorage: (_c = payload.selectedStorage) !== null && _c !== void 0 ? _c : '',
        });
    }
    yield cart.save();
    return populateCart(userId);
});
const removeCartItem = (userId, productId) => __awaiter(void 0, void 0, void 0, function* () {
    yield cart_model_1.Cart.findOneAndUpdate({ user: userId }, { $pull: { items: { product: productId } } });
    return populateCart(userId);
});
const clearCart = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    yield cart_model_1.Cart.findOneAndUpdate({ user: userId }, { items: [] });
    return { user: userId, items: [] };
});
exports.CartServices = {
    getMyCart,
    addOrUpdateCartItem,
    removeCartItem,
    clearCart,
};
