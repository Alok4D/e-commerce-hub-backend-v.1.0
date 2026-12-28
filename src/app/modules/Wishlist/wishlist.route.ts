import express from 'express';
import httpStatus from 'http-status';
import { Types } from 'mongoose';
import auth from '../../middlwares/auth';
import catchAsync from '../../utlis/catchAsync';
import sendResponse from '../../utlis/sendResponse';
import { USER_ROLE } from '../user/user.constant';
import { Wishlist } from './wishlist.model';

const router = express.Router();

const populateWishlist = (userId: string) =>
  Wishlist.findOne({ user: userId }).populate({
    path: 'products',
    select:
      'title slug frontImage backImage regularPrice salePrice effectivePrice discountBadge stock outOfStock moq warranty sellerName verifiedSeller category',
    populate: { path: 'category', select: 'name slug' },
  });

router.get(
  '/',
  auth(USER_ROLE.user, USER_ROLE.admin),
  catchAsync(async (req, res) => {
    let doc = await populateWishlist(req.user.userId);
    if (!doc) {
      await Wishlist.create({ user: req.user.userId, products: [] });
      doc = await populateWishlist(req.user.userId);
    }
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Wishlist retrieved successfully!',
      data: doc,
    });
  }),
);

router.post(
  '/toggle/:productId',
  auth(USER_ROLE.user, USER_ROLE.admin),
  catchAsync(async (req, res) => {
    const productId = String(req.params.productId);
    let doc = await Wishlist.findOne({ user: req.user.userId });
    if (!doc) {
      doc = await Wishlist.create({ user: req.user.userId, products: [] });
    }

    const exists = doc.products.some((p) => String(p) === productId);
    if (exists) {
      doc.products = doc.products.filter((p) => String(p) !== productId);
    } else {
      doc.products.push(new Types.ObjectId(productId));
    }
    await doc.save();

    const populated = await populateWishlist(req.user.userId);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: exists
        ? 'Product removed from wishlist!'
        : 'Product added to wishlist!',
      data: populated,
    });
  }),
);

export const WishlistRoutes = router;
