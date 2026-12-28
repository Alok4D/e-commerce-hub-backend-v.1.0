import httpStatus from 'http-status';
import catchAsync from '../../utlis/catchAsync';
import sendResponse from '../../utlis/sendResponse';
import { CartServices } from './cart.service';

const getMyCart = catchAsync(async (req, res) => {
  const result = await CartServices.getMyCart(req.user.userId);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Cart retrieved successfully!',
    data: result,
  });
});

const upsertItem = catchAsync(async (req, res) => {
  const result = await CartServices.addOrUpdateCartItem(
    req.user.userId,
    req.body,
  );
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Cart updated successfully!',
    data: result,
  });
});

const removeItem = catchAsync(async (req, res) => {
  const result = await CartServices.removeCartItem(
    req.user.userId,
    String(req.params.productId),
  );
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Item removed from cart!',
    data: result,
  });
});

const clearCart = catchAsync(async (req, res) => {
  const result = await CartServices.clearCart(req.user.userId);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Cart cleared successfully!',
    data: result,
  });
});

export const CartControllers = {
  getMyCart,
  upsertItem,
  removeItem,
  clearCart,
};
