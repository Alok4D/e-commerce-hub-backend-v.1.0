import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../utlis/catchAsync';
import { extractOptionalUserId } from '../../utlis/extractOptionalUserId';
import sendResponse from '../../utlis/sendResponse';
import { PaymentServices } from './payment.service';

const createStripeCheckoutSession = catchAsync(
  async (req: Request, res: Response) => {
    const userId = extractOptionalUserId(req.headers.authorization);
    const originHeader =
      typeof req.headers.origin === 'string' ? req.headers.origin : undefined;

    const result = await PaymentServices.createStripeCheckoutSession(
      req.body,
      userId,
      originHeader,
    );

    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Stripe Checkout session created successfully!',
      data: result,
    });
  },
);

const verifyStripeSession = catchAsync(async (req: Request, res: Response) => {
  const result = await PaymentServices.verifyStripeSession(req.body.sessionId);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Stripe payment verified and order confirmed!',
    data: result,
  });
});

const cancelStripeSession = catchAsync(async (req: Request, res: Response) => {
  const result = await PaymentServices.cancelStripeSession(req.body.sessionId);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Stripe checkout cancellation recorded.',
    data: result,
  });
});

const stripeWebhook = catchAsync(async (req: Request, res: Response) => {
  const signature =
    typeof req.headers['stripe-signature'] === 'string'
      ? req.headers['stripe-signature']
      : undefined;
  const rawBody = Buffer.isBuffer(req.body)
    ? req.body
    : Buffer.from(JSON.stringify(req.body || {}));

  const result = await PaymentServices.handleStripeWebhook(rawBody, signature);
  res.status(httpStatus.OK).json(result);
});

export const PaymentControllers = {
  createStripeCheckoutSession,
  verifyStripeSession,
  cancelStripeSession,
  stripeWebhook,
};
