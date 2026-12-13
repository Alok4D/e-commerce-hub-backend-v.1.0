import httpStatus from 'http-status';
import { Types } from 'mongoose';
import AppError from '../../errors/AppError';
import { Product } from '../Product/product.model';
import { Cart } from './cart.model';

const populateCart = (userId: string) =>
  Cart.findOne({ user: userId }).populate({
    path: 'items.product',
    select:
      'title slug frontImage regularPrice salePrice effectivePrice stock outOfStock moq warranty sellerName verifiedSeller',
  });

const getMyCart = async (userId: string) => {
  let cart = await populateCart(userId);
  if (!cart) {
    await Cart.create({ user: userId, items: [] });
    cart = await populateCart(userId);
  }
  return cart;
};

const addOrUpdateCartItem = async (
  userId: string,
  payload: {
    productId: string;
    quantity?: number;
    selectedColor?: string;
    selectedStorage?: string;
  },
) => {
  const product = await Product.findOne({
    _id: payload.productId,
    isDeleted: false,
    status: 'published',
  });
  if (!product) {
    throw new AppError(httpStatus.NOT_FOUND, 'Product not found!');
  }
  if (product.stock <= 0 || product.outOfStock) {
    throw new AppError(httpStatus.BAD_REQUEST, 'This product is out of stock!');
  }

  const minQty = Math.max(1, product.moq || 1);
  const qty = Math.max(minQty, payload.quantity ?? minQty);
  if (qty > product.stock) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      `Only ${product.stock} unit(s) available in stock!`,
    );
  }

  let cart = await Cart.findOne({ user: userId });
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }

  const idx = cart.items.findIndex(
    (item) => String(item.product) === payload.productId,
  );

  if (idx > -1) {
    cart.items[idx].quantity = Math.min(product.stock, qty);
    if (payload.selectedColor !== undefined) {
      cart.items[idx].selectedColor = payload.selectedColor;
    }
    if (payload.selectedStorage !== undefined) {
      cart.items[idx].selectedStorage = payload.selectedStorage;
    }
  } else {
    cart.items.push({
      product: new Types.ObjectId(payload.productId),
      quantity: qty,
      selectedColor: payload.selectedColor ?? '',
      selectedStorage: payload.selectedStorage ?? '',
    });
  }

  await cart.save();
  return populateCart(userId);
};

const removeCartItem = async (userId: string, productId: string) => {
  await Cart.findOneAndUpdate(
    { user: userId },
    { $pull: { items: { product: productId } } },
  );
  return populateCart(userId);
};

const clearCart = async (userId: string) => {
  await Cart.findOneAndUpdate({ user: userId }, { items: [] });
  return { user: userId, items: [] };
};

export const CartServices = {
  getMyCart,
  addOrUpdateCartItem,
  removeCartItem,
  clearCart,
};
