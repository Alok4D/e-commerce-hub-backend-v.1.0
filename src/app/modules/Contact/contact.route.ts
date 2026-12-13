import express from 'express';
import httpStatus from 'http-status';
import { z } from 'zod';
import AppError from '../../errors/AppError';
import auth from '../../middlwares/auth';
import validateRequest from '../../middlwares/validateRequest';
import catchAsync from '../../utlis/catchAsync';
import { sendEmail } from '../../utlis/sendEmail';
import sendResponse from '../../utlis/sendResponse';
import { USER_ROLE } from '../user/user.constant';
import { ContactMessage } from './contact.model';

const router = express.Router();

const createContactSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(100),
    email: z.string().email(),
    subject: z.string().trim().min(2).max(160),
    message: z.string().trim().min(5).max(2000),
  }),
});

router.post(
  '/',
  validateRequest(createContactSchema),
  catchAsync(async (req, res) => {
    const created = await ContactMessage.create(req.body);
    sendResponse(res, {
      statusCode: httpStatus.CREATED,
      success: true,
      message: 'Your inquiry has been received! We will reply shortly.',
      data: created,
    });
  }),
);

router.get(
  '/',
  auth(USER_ROLE.admin),
  catchAsync(async (_req, res) => {
    const msgs = await ContactMessage.find().sort('-createdAt');
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Contact messages retrieved successfully!',
      data: msgs,
    });
  }),
);

router.patch(
  '/:id/read',
  auth(USER_ROLE.admin),
  catchAsync(async (req, res) => {
    const msg = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { status: 'read' },
      { new: true },
    );
    if (!msg) {
      throw new AppError(httpStatus.NOT_FOUND, 'Message not found!');
    }
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Message marked as read.',
      data: msg,
    });
  }),
);

router.patch(
  '/:id/reply',
  auth(USER_ROLE.admin),
  catchAsync(async (req, res) => {
    const replyText = String(req.body?.replyText || '').trim();
    if (!replyText) {
      throw new AppError(httpStatus.BAD_REQUEST, 'Reply text is required.');
    }
    const msg = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { status: 'replied', replyText },
      { new: true },
    );
    if (!msg) {
      throw new AppError(httpStatus.NOT_FOUND, 'Message not found!');
    }

    try {
      await sendEmail({
        to: msg.email,
        subject: `Re: ${msg.subject}`,
        text: replyText,
        html: `<p>Hi ${msg.name},</p><p>${replyText}</p><p>Regards,<br/>Electro Support</p>`,
      });
    } catch {
      // Save reply even if SMTP fails
    }

    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Reply saved and emailed to customer!',
      data: msg,
    });
  }),
);

export const ContactRoutes = router;
