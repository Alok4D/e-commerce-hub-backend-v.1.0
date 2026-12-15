import httpStatus from 'http-status';
import Stripe from 'stripe';
import config from '../../config';
import AppError from '../../errors/AppError';
import { Order } from '../Order/order.model';
import { OrderServices } from '../Order/order.service';

let stripeInstance: Stripe | null = null;

function getStripeClient(): Stripe {
  if (!config.stripe.secret_key) {
    throw new AppError(
      httpStatus.SERVICE_UNAVAILABLE,
      'Stripe secret key is not configured on the server.',
    );
  }
  if (!stripeInstance) {
    stripeInstance = new Stripe(config.stripe.secret_key);
  }
  return stripeInstance;
}

function resolveFrontendBaseUrl(originHeader?: string): string {
  if (
    originHeader &&
    (/^http:\/\/(localhost|127\.0\.0\.1):3000$/i.test(originHeader) ||
      /^https:\/\/e-commerce-hub-frontend.*\.vercel\.app$/i.test(originHeader))
  ) {
    return originHeader.replace(/\/+$/, '');
  }
  return config.storefront_url.replace(/\/+$/, '');
}

const createStripeCheckoutSession = async (
  payload: Record<string, unknown>,
  userId?: string,
  originHeader?: string,
) => {
  const stripe = getStripeClient();
  const draft = await OrderServices.prepareOrderDraft(payload);

  if (draft.totalAmount < 0.5) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'Stripe requires a minimum order total of $0.50 USD.',
    );
  }

  const now = new Date();
  const pendingOrder = await Order.create({
    orderNumber: draft.orderNumber,
    user: userId || undefined,
    customerName: draft.customerName,
    customerEmail: draft.customerEmail,
    customerPhone: draft.customerPhone,
    shippingAddress: draft.shippingAddress,
    shippingMethod: draft.shippingMethod,
    paymentMethod: 'Stripe',
    paymentStatus: 'Pending',
    orderStatus: 'Pending',
    subtotal: draft.subtotal,
    shippingCost: draft.shippingCost,
    discountAmount: draft.discountAmount,
    totalAmount: draft.totalAmount,
    couponCode: draft.couponCode,
    otpVerified: false,
    stockDeducted: false,
    orderNotes: draft.orderNotes,
    items: draft.items,
    trackingSteps: OrderServices.buildTrackingSteps('Pending', now),
  });

  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] =
    draft.items.map((item) => ({
      price_data: {
        currency: 'usd',
        product_data: {
          name: item.title,
          ...(item.image.startsWith('http') ? { images: [item.image] } : {}),
        },
        unit_amount: Math.round(item.price * 100),
      },
      quantity: item.qty,
    }));

  if (draft.shippingCost > 0) {
    lineItems.push({
      price_data: {
        currency: 'usd',
        product_data: {
          name: draft.shippingMethod,
        },
        unit_amount: Math.round(draft.shippingCost * 100),
      },
      quantity: 1,
    });
  }

  let discounts: Stripe.Checkout.SessionCreateParams.Discount[] | undefined;
  if (draft.discountAmount > 0) {
    const coupon = await stripe.coupons.create({
      amount_off: Math.round(draft.discountAmount * 100),
      currency: 'usd',
      duration: 'once',
      name: draft.couponCode ? `Coupon ${draft.couponCode}` : 'Store Discount',
    });
    discounts = [{ coupon: coupon.id }];
  }

  const baseUrl = resolveFrontendBaseUrl(originHeader);

  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: draft.customerEmail,
      line_items: lineItems,
      ...(discounts ? { discounts } : {}),
      metadata: {
        orderId: String(pendingOrder._id),
        orderNumber: draft.orderNumber,
        userId: userId || '',
      },
      success_url: `${baseUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}&order=${encodeURIComponent(draft.orderNumber)}`,
      cancel_url: `${baseUrl}/checkout/cancel?session_id={CHECKOUT_SESSION_ID}&order=${encodeURIComponent(draft.orderNumber)}`,
    });

    pendingOrder.stripeSessionId = session.id;
    await pendingOrder.save();

    return {
      checkoutUrl: session.url,
      sessionId: session.id,
      orderNumber: draft.orderNumber,
      orderId: String(pendingOrder._id),
    };
  } catch (err) {
    await Order.findByIdAndDelete(pendingOrder._id).catch(() => null);
    throw err;
  }
};

const verifyStripeSession = async (sessionId: string) => {
  const stripe = getStripeClient();
  const session = await stripe.checkout.sessions.retrieve(sessionId);

  const orderId = session.metadata?.orderId;
  const order = orderId
    ? await Order.findById(orderId)
    : await Order.findOne({ stripeSessionId: session.id });

  if (!order) {
    throw new AppError(
      httpStatus.NOT_FOUND,
      'Matching order for this Stripe session was not found.',
    );
  }

  if (session.payment_status !== 'paid') {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'Payment has not been completed on Stripe yet.',
    );
  }

  const txId =
    typeof session.payment_intent === 'string'
      ? session.payment_intent
      : session.payment_intent?.id || session.id;

  return OrderServices.finalizeOnlinePaidOrder(String(order._id), txId);
};

const cancelStripeSession = async (sessionId: string) => {
  const order = await Order.findOne({ stripeSessionId: sessionId });
  if (!order) {
    return null;
  }
  if (order.paymentStatus === 'Paid') {
    return order;
  }
  order.paymentStatus = 'Failed';
  order.orderStatus = 'Cancelled';
  order.trackingSteps = OrderServices.buildTrackingSteps(
    'Cancelled',
    order.createdAt || new Date(),
  );
  await order.save();
  return order;
};

const handleStripeWebhook = async (rawBody: Buffer, signature?: string) => {
  const stripe = getStripeClient();
  if (!config.stripe.webhook_secret) {
    throw new AppError(
      httpStatus.SERVICE_UNAVAILABLE,
      'Stripe webhook secret is not configured.',
    );
  }
  if (!signature) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'Missing stripe-signature header.',
    );
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      rawBody,
      signature,
      config.stripe.webhook_secret,
    );
  } catch (err) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      err instanceof Error
        ? `Webhook signature verification failed: ${err.message}`
        : 'Invalid Stripe webhook signature.',
    );
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    if (session.payment_status === 'paid') {
      const orderId = session.metadata?.orderId;
      const targetOrder = orderId
        ? await Order.findById(orderId)
        : await Order.findOne({ stripeSessionId: session.id });
      if (targetOrder) {
        const txId =
          typeof session.payment_intent === 'string'
            ? session.payment_intent
            : session.payment_intent?.id || session.id;
        await OrderServices.finalizeOnlinePaidOrder(
          String(targetOrder._id),
          txId,
        );
      }
    }
  } else if (event.type === 'checkout.session.expired') {
    const session = event.data.object as Stripe.Checkout.Session;
    await cancelStripeSession(session.id);
  }

  return { received: true, type: event.type };
};

export const PaymentServices = {
  createStripeCheckoutSession,
  verifyStripeSession,
  cancelStripeSession,
  handleStripeWebhook,
};
