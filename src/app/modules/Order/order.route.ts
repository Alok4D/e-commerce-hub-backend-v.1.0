import express from 'express';
import httpStatus from 'http-status';
import { z } from 'zod';
import auth from '../../middlwares/auth';
import validateRequest from '../../middlwares/validateRequest';
import catchAsync from '../../utlis/catchAsync';
import { extractOptionalUserId } from '../../utlis/extractOptionalUserId';
import sendResponse from '../../utlis/sendResponse';
import { USER_ROLE } from '../user/user.constant';
import { OrderServices } from './order.service';

const router = express.Router();

const sendOtpSchema = z.object({
  body: z.object({
    email: z.string().email(),
    customerName: z.string().optional(),
  }),
});

const verifyOtpSchema = z.object({
  body: z.object({
    email: z.string().email(),
    otp: z.string().length(6),
  }),
});

const trackOrderSchema = z.object({
  body: z.object({
    orderNumber: z.string().trim().min(2),
    email: z.string().email(),
  }),
});

const vendorOrderStatusSchema = z.object({
  body: z.object({
    orderStatus: z.enum(['Processing', 'Shipped', 'Completed']),
  }),
});

router.post(
  '/send-otp',
  validateRequest(sendOtpSchema),
  catchAsync(async (req, res) => {
    const result = await OrderServices.sendCheckoutOtp(
      req.body.email,
      req.body.customerName,
    );
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Checkout verification OTP sent to your email!',
      data: result,
    });
  }),
);

router.post(
  '/verify-otp',
  validateRequest(verifyOtpSchema),
  catchAsync(async (req, res) => {
    const result = await OrderServices.verifyCheckoutOtp(
      req.body.email,
      req.body.otp,
    );
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Checkout OTP verified!',
      data: result,
    });
  }),
);

router.post(
  '/track',
  validateRequest(trackOrderSchema),
  catchAsync(async (req, res) => {
    const result = await OrderServices.trackOrder(
      req.body.orderNumber,
      req.body.email,
    );
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Order tracking details retrieved!',
      data: result,
    });
  }),
);

router.post(
  '/',
  catchAsync(async (req, res) => {
    const userId = extractOptionalUserId(req.headers.authorization);
    const result = await OrderServices.createOrder(req.body, userId);
    sendResponse(res, {
      statusCode: httpStatus.CREATED,
      success: true,
      message: 'Order placed successfully!',
      data: result,
    });
  }),
);

router.get(
  '/my',
  auth(USER_ROLE.user, USER_ROLE.vendor, USER_ROLE.admin),
  catchAsync(async (req, res) => {
    const result = await OrderServices.getMyOrders(
      req.user.userId,
      req.user.email,
    );
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Your orders retrieved successfully!',
      data: result,
    });
  }),
);

router.patch(
  '/:id/cancel',
  auth(USER_ROLE.user, USER_ROLE.admin),
  catchAsync(async (req, res) => {
    const result = await OrderServices.cancelMyOrder(
      req.user.userId,
      req.user.email,
      String(req.params.id),
    );
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Order cancelled successfully!',
      data: result,
    });
  }),
);

router.get(
  '/vendor/my',
  auth(USER_ROLE.vendor),
  catchAsync(async (req, res) => {
    const result = await OrderServices.getVendorOrders(
      req.user.userId,
      req.query,
    );
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Vendor orders retrieved successfully!',
      data: result,
    });
  }),
);

router.patch(
  '/vendor/:id/status',
  auth(USER_ROLE.vendor),
  validateRequest(vendorOrderStatusSchema),
  catchAsync(async (req, res) => {
    const result = await OrderServices.updateVendorOrderStatus(
      req.user.userId,
      String(req.params.id),
      req.body.orderStatus,
    );
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Vendor order fulfillment status updated!',
      data: result,
    });
  }),
);

router.get(
  '/overview/analytics',
  auth(USER_ROLE.admin),
  catchAsync(async (_req, res) => {
    const result = await OrderServices.getAdminOverviewAnalytics();
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Dashboard overview analytics retrieved!',
      data: result,
    });
  }),
);

router.get(
  '/',
  auth(USER_ROLE.admin),
  catchAsync(async (req, res) => {
    const result = await OrderServices.getAllOrdersAdmin(req.query);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'All orders retrieved successfully!',
      data: result,
    });
  }),
);

router.patch(
  '/:id/status',
  auth(USER_ROLE.admin),
  catchAsync(async (req, res) => {
    const result = await OrderServices.updateOrderStatusAdmin(
      String(req.params.id),
      req.body,
    );
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Order status updated successfully!',
      data: result,
    });
  }),
);

export const OrderRoutes = router;
