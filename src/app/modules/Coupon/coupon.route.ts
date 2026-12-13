import express from 'express';
import httpStatus from 'http-status';
import { z } from 'zod';
import AppError from '../../errors/AppError';
import auth from '../../middlwares/auth';
import validateRequest from '../../middlwares/validateRequest';
import catchAsync from '../../utlis/catchAsync';
import sendResponse from '../../utlis/sendResponse';
import { USER_ROLE } from '../user/user.constant';
import { Coupon } from './coupon.model';

const router = express.Router();

const couponBodySchema = z.object({
  body: z.object({
    code: z.string().trim().min(2).max(40),
    discountType: z.enum(['percentage', 'fixed']),
    discountValue: z.number().positive(),
    minSpend: z.number().min(0).default(0),
    applicableCategoryIds: z.array(z.string()).optional(),
    usageLimit: z.number().int().min(1).default(100),
    expiresAt: z.string().min(1),
    isActive: z.boolean().optional(),
  }),
});

router.post(
  '/validate',
  catchAsync(async (req, res) => {
    const code = String(req.body?.code || '').trim().toUpperCase();
    const subtotal = Number(req.body?.subtotal || 0);

    if (!code) {
      throw new AppError(httpStatus.BAD_REQUEST, 'Coupon code is required.');
    }

    const coupon = await Coupon.findOne({ code });
    if (!coupon || !coupon.isActive) {
      throw new AppError(
        httpStatus.NOT_FOUND,
        `Coupon "${code}" is invalid or inactive.`,
      );
    }
    if (new Date(coupon.expiresAt).getTime() < Date.now()) {
      throw new AppError(httpStatus.BAD_REQUEST, 'This coupon has expired.');
    }
    if (coupon.usageCount >= coupon.usageLimit) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        'Coupon usage limit has been reached.',
      );
    }
    if (subtotal < coupon.minSpend) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        `Minimum spend of $${coupon.minSpend} required for this coupon.`,
      );
    }

    const discountAmount =
      coupon.discountType === 'percentage'
        ? Math.round((subtotal * coupon.discountValue) / 100 * 100) / 100
        : Math.min(subtotal, coupon.discountValue);

    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: `Coupon "${coupon.code}" applied!`,
      data: {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        discountAmount,
      },
    });
  }),
);

router.get(
  '/',
  auth(USER_ROLE.admin),
  catchAsync(async (_req, res) => {
    const coupons = await Coupon.find()
      .populate('applicableCategoryIds', 'name slug')
      .sort('-createdAt');
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Coupons retrieved successfully!',
      data: coupons,
    });
  }),
);

router.post(
  '/',
  auth(USER_ROLE.admin),
  validateRequest(couponBodySchema),
  catchAsync(async (req, res) => {
    const coupon = await Coupon.create({
      ...req.body,
      code: req.body.code.toUpperCase(),
    });
    sendResponse(res, {
      statusCode: httpStatus.CREATED,
      success: true,
      message: 'Coupon created successfully!',
      data: coupon,
    });
  }),
);

router.patch(
  '/:id',
  auth(USER_ROLE.admin),
  catchAsync(async (req, res) => {
    const updated = await Coupon.findByIdAndUpdate(
      req.params.id,
      req.body.code
        ? { ...req.body, code: String(req.body.code).toUpperCase() }
        : req.body,
      { new: true, runValidators: true },
    );
    if (!updated) {
      throw new AppError(httpStatus.NOT_FOUND, 'Coupon not found!');
    }
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Coupon updated successfully!',
      data: updated,
    });
  }),
);

router.delete(
  '/:id',
  auth(USER_ROLE.admin),
  catchAsync(async (req, res) => {
    const deleted = await Coupon.findByIdAndDelete(req.params.id);
    if (!deleted) {
      throw new AppError(httpStatus.NOT_FOUND, 'Coupon not found!');
    }
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Coupon deleted successfully!',
      data: null,
    });
  }),
);

export const CouponRoutes = router;
