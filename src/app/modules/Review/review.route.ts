import express from 'express';
import httpStatus from 'http-status';
import { z } from 'zod';
import AppError from '../../errors/AppError';
import auth from '../../middlwares/auth';
import validateRequest from '../../middlwares/validateRequest';
import catchAsync from '../../utlis/catchAsync';
import sendResponse from '../../utlis/sendResponse';
import { Order } from '../Order/order.model';
import { Product } from '../Product/product.model';
import { USER_ROLE } from '../user/user.constant';
import { Review } from './review.model';

const router = express.Router();

async function checkUserReviewEligibility(
  userId: string,
  email: string,
  productId: string,
) {
  const normalizedEmail = email.trim().toLowerCase();
  const existingReview = await Review.findOne({
    product: productId,
    $or: [{ user: userId }, { customerEmail: normalizedEmail }],
  });
  if (existingReview) {
    return {
      canReview: false,
      hasReviewed: true,
      reason: 'You have already submitted a review for this product.',
    };
  }

  const completedOrder = await Order.findOne({
    $or: [{ user: userId }, { customerEmail: normalizedEmail }],
    'items.product': productId,
    orderStatus: 'Completed',
  });

  if (!completedOrder) {
    return {
      canReview: false,
      hasReviewed: false,
      reason:
        'Only verified customers who purchased and received (Completed) this product can submit a review.',
    };
  }

  return {
    canReview: true,
    hasReviewed: false,
    reason: '',
  };
}

async function syncProductRating(productId: string) {
  const approved = await Review.find({ product: productId, status: 'approved' });
  const reviewsCount = approved.length;
  const rating =
    reviewsCount > 0
      ? Math.round(
          (approved.reduce((sum, r) => sum + r.rating, 0) / reviewsCount) * 10,
        ) / 10
      : 5;
  await Product.findByIdAndUpdate(productId, { rating, reviewsCount });
}

const createReviewSchema = z.object({
  body: z.object({
    productId: z.string().min(1),
    rating: z.number().int().min(1).max(5),
    comment: z.string().trim().min(3).max(1000),
  }),
});

router.get(
  '/product/:productId',
  catchAsync(async (req, res) => {
    const reviews = await Review.find({
      product: req.params.productId,
      status: 'approved',
    }).sort('-createdAt');
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Product reviews retrieved!',
      data: reviews,
    });
  }),
);

router.get(
  '/my',
  auth(USER_ROLE.user, USER_ROLE.admin),
  catchAsync(async (req, res) => {
    const reviews = await Review.find({
      $or: [{ user: req.user.userId }, { customerEmail: req.user.email }],
    })
      .populate('product', 'title slug frontImage')
      .sort('-createdAt');
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Your reviews retrieved!',
      data: reviews,
    });
  }),
);

router.get(
  '/eligibility/:productId',
  auth(USER_ROLE.user, USER_ROLE.admin),
  catchAsync(async (req, res) => {
    const result = await checkUserReviewEligibility(
      req.user.userId,
      req.user.email,
      String(req.params.productId),
    );
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Review eligibility checked!',
      data: result,
    });
  }),
);

router.post(
  '/',
  auth(USER_ROLE.user, USER_ROLE.admin),
  validateRequest(createReviewSchema),
  catchAsync(async (req, res) => {
    const product = await Product.findById(req.body.productId);
    if (!product) {
      throw new AppError(httpStatus.NOT_FOUND, 'Product not found!');
    }

    const eligibility = await checkUserReviewEligibility(
      req.user.userId,
      req.user.email,
      String(product._id),
    );
    if (!eligibility.canReview) {
      throw new AppError(httpStatus.FORBIDDEN, eligibility.reason);
    }

    const review = await Review.create({
      product: product._id,
      user: req.user.userId,
      customerName: req.body.customerName || req.user.email.split('@')[0],
      customerEmail: req.user.email,
      rating: req.body.rating,
      comment: req.body.comment,
      status: 'approved',
    });

    await syncProductRating(String(product._id));

    sendResponse(res, {
      statusCode: httpStatus.CREATED,
      success: true,
      message: 'Review submitted successfully!',
      data: review,
    });
  }),
);

router.get(
  '/vendor/my',
  auth(USER_ROLE.vendor),
  catchAsync(async (req, res) => {
    const vendorProducts = await Product.find({
      ownerUser: req.user.userId,
      isDeleted: false,
    }).select('_id');
    const productIds = vendorProducts.map((p) => p._id);
    const reviews = await Review.find({ product: { $in: productIds } })
      .populate('product', 'title slug frontImage')
      .sort('-createdAt');
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Vendor product reviews retrieved!',
      data: reviews,
    });
  }),
);

router.patch(
  '/:id/reply',
  auth(USER_ROLE.vendor),
  catchAsync(async (req, res) => {
    const existing = await Review.findById(req.params.id).populate(
      'product',
      'ownerUser',
    );
    if (!existing) {
      throw new AppError(httpStatus.NOT_FOUND, 'Review not found!');
    }
    const prod = existing.product as unknown as { ownerUser?: unknown } | null;
    if (!prod || String(prod.ownerUser) !== req.user.userId) {
      throw new AppError(
        httpStatus.FORBIDDEN,
        'You can only reply to reviews on your own products.',
      );
    }
    existing.adminReply = String(req.body?.replyText || '').trim();
    await existing.save();
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Reply saved successfully!',
      data: existing,
    });
  }),
);

router.get(
  '/',
  auth(USER_ROLE.admin),
  catchAsync(async (_req, res) => {
    const reviews = await Review.find()
      .populate('product', 'title slug frontImage')
      .sort('-createdAt');
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'All reviews retrieved!',
      data: reviews,
    });
  }),
);

router.patch(
  '/:id',
  auth(USER_ROLE.admin),
  catchAsync(async (req, res) => {
    const updated = await Review.findByIdAndUpdate(
      req.params.id,
      {
        ...(req.body.status ? { status: req.body.status } : {}),
        ...(req.body.adminReply !== undefined
          ? { adminReply: req.body.adminReply }
          : {}),
      },
      { new: true, runValidators: true },
    );
    if (!updated) {
      throw new AppError(httpStatus.NOT_FOUND, 'Review not found!');
    }
    await syncProductRating(String(updated.product));
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Review updated successfully!',
      data: updated,
    });
  }),
);

router.delete(
  '/:id',
  auth(USER_ROLE.admin),
  catchAsync(async (req, res) => {
    const deleted = await Review.findByIdAndDelete(req.params.id);
    if (!deleted) {
      throw new AppError(httpStatus.NOT_FOUND, 'Review not found!');
    }
    await syncProductRating(String(deleted.product));
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Review deleted!',
      data: null,
    });
  }),
);

export const ReviewRoutes = router;
