import express from 'express';
import httpStatus from 'http-status';
import { z } from 'zod';
import AppError from '../../errors/AppError';
import auth from '../../middlwares/auth';
import validateRequest from '../../middlwares/validateRequest';
import catchAsync from '../../utlis/catchAsync';
import sendResponse from '../../utlis/sendResponse';
import { USER_ROLE } from '../user/user.constant';
import { NewsletterSubscriber } from './newsletter.model';

const router = express.Router();

const subscribeSchema = z.object({
  body: z.object({
    email: z.string().trim().email('Please enter a valid email address.'),
    source: z.string().trim().max(60).optional(),
  }),
});

router.post(
  '/subscribe',
  validateRequest(subscribeSchema),
  catchAsync(async (req, res) => {
    const email = String(req.body.email).toLowerCase().trim();
    const source = String(req.body.source || 'elehaus-footer').trim();

    const existing = await NewsletterSubscriber.findOne({ email });
    if (existing) {
      if (!existing.isActive) {
        existing.isActive = true;
        existing.source = source;
        await existing.save();
        sendResponse(res, {
          statusCode: httpStatus.OK,
          success: true,
          message: 'Welcome back! Your newsletter subscription is active again.',
          data: existing,
        });
        return;
      }
      sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: 'You are already subscribed to our newsletter!',
        data: existing,
      });
      return;
    }

    const created = await NewsletterSubscriber.create({
      email,
      source,
      isActive: true,
    });

    sendResponse(res, {
      statusCode: httpStatus.CREATED,
      success: true,
      message: 'Thank you for subscribing! Check your inbox for 10% Off updates.',
      data: created,
    });
  }),
);

router.get(
  '/',
  auth(USER_ROLE.admin),
  catchAsync(async (_req, res) => {
    const subscribers = await NewsletterSubscriber.find().sort('-createdAt');
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Newsletter subscribers retrieved successfully!',
      data: subscribers,
    });
  }),
);

router.delete(
  '/:id',
  auth(USER_ROLE.admin),
  catchAsync(async (req, res) => {
    const deleted = await NewsletterSubscriber.findByIdAndDelete(req.params.id);
    if (!deleted) {
      throw new AppError(httpStatus.NOT_FOUND, 'Subscriber not found!');
    }
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Subscriber removed successfully!',
      data: null,
    });
  }),
);

export const NewsletterRoutes = router;
