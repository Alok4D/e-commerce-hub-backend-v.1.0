import httpStatus from 'http-status';
import jwt from 'jsonwebtoken';
import config from '../../config';
import AppError from '../../errors/AppError';
import { Brand } from '../Brand/brand.model';
import { Cart } from '../Cart/cart.model';
import { Category } from '../Category/category.model';
import { Coupon } from '../Coupon/coupon.model';
import { Product } from '../Product/product.model';
import { User } from '../user/user.model';
import { VendorProfile } from '../Vendor/vendor.model';
import { generateOtp, hashOtp, verifyOtpHash } from '../../utlis/otp';
import { sendEmail } from '../../utlis/sendEmail';
import {
  CheckoutOtp,
  Order,
  TOrder,
  TOrderItem,
  TOrderStatus,
  TPaymentStatus,
} from './order.model';

function buildTrackingSteps(status: TOrderStatus, createdAt: Date) {
  const formatted = createdAt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  if (status === 'Cancelled') {
    return [
      { label: 'Order Placed', date: formatted, done: true },
      { label: 'Cancelled', date: formatted, done: true },
    ];
  }

  return [
    { label: 'Order Placed', date: formatted, done: true },
    {
      label: 'Processing',
      date: ['Processing', 'Shipped', 'Completed'].includes(status)
        ? formatted
        : 'Pending',
      done: ['Processing', 'Shipped', 'Completed'].includes(status),
    },
    {
      label: 'Shipped',
      date: ['Shipped', 'Completed'].includes(status) ? formatted : 'Pending',
      done: ['Shipped', 'Completed'].includes(status),
    },
    {
      label: 'Completed',
      date: status === 'Completed' ? formatted : 'Estimated 2-4 days',
      done: status === 'Completed',
    },
  ];
}

const sendCheckoutOtp = async (email: string, customerName?: string) => {
  const normalized = email.trim().toLowerCase();
  const code = generateOtp();
  const expiresAt = new Date(
    Date.now() + config.otp_expires_in_minutes * 60 * 1000,
  );

  await CheckoutOtp.deleteMany({ email: normalized });
  await CheckoutOtp.create({
    email: normalized,
    otpHash: hashOtp(code),
    expiresAt,
  });

  await sendEmail({
    to: normalized,
    subject: 'Electro Store - Order Verification OTP',
    text: `Your order verification OTP is ${code}. Valid for ${config.otp_expires_in_minutes} minutes.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; border: 1px solid #ebebeb; padding: 24px;">
        <h2 style="margin: 0 0 12px; color: #000000;">Order Authenticity Verification</h2>
        <p style="color: #555555; font-size: 14px;">Hi ${customerName || 'Valued Customer'},</p>
        <p style="color: #555555; font-size: 14px;">Use the 6-digit OTP code below to confirm and place your order on Electro:</p>
        <div style="margin: 20px 0; padding: 14px; background: #fafafa; border: 1px dashed #F03333; text-align: center; font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #000000;">
          ${code}
        </div>
        <p style="color: #888888; font-size: 12px;">This code expires in ${config.otp_expires_in_minutes} minutes.</p>
      </div>
    `,
  });

  return {
    email: normalized,
    expiresInMinutes: config.otp_expires_in_minutes,
  };
};

const verifyCheckoutOtp = async (email: string, otp: string) => {
  const normalized = email.trim().toLowerCase();
  const record = await CheckoutOtp.findOne({ email: normalized });
  if (!record || record.expiresAt.getTime() < Date.now()) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'OTP has expired or was not requested. Please request a new code.',
    );
  }

  const matched = verifyOtpHash(otp.trim(), record.otpHash);
  if (!matched) {
    throw new AppError(httpStatus.BAD_REQUEST, 'Invalid OTP code!');
  }

  await CheckoutOtp.deleteMany({ email: normalized });

  const otpVerificationToken = jwt.sign(
    { email: normalized, purpose: 'checkout_otp' },
    config.jwt_access_secret as string,
    { expiresIn: '15m' },
  );

  return { otpVerified: true, otpVerificationToken };
};

export interface PreparedOrderDraft {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: TOrder['shippingAddress'];
  shippingMethod: string;
  subtotal: number;
  shippingCost: number;
  discountAmount: number;
  totalAmount: number;
  couponCode: string;
  couponId?: string;
  orderNotes: string;
  items: TOrderItem[];
}

const prepareOrderDraft = async (
  payload: Record<string, unknown>,
): Promise<PreparedOrderDraft> => {
  const customerEmail = String(payload.customerEmail || '')
    .trim()
    .toLowerCase();
  const customerName = String(payload.customerName || '').trim();
  const customerPhone = String(payload.customerPhone || '').trim();

  if (!customerEmail || !customerName || !customerPhone) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'Customer name, email, and phone are required.',
    );
  }

  const rawItems = Array.isArray(payload.items) ? payload.items : [];
  if (rawItems.length === 0) {
    throw new AppError(httpStatus.BAD_REQUEST, 'Order must contain items.');
  }

  let subtotal = 0;
  const orderItems: TOrderItem[] = [];

  for (const item of rawItems as Array<{
    productId: string;
    qty?: number;
    quantity?: number;
  }>) {
    const product = await Product.findOne({
      _id: item.productId,
      isDeleted: false,
    })
      .populate('category', 'name')
      .populate('vendor', 'shopName commissionRate user');
    if (!product) {
      throw new AppError(httpStatus.NOT_FOUND, 'Ordered product not found!');
    }
    const qty = Math.max(1, Number(item.qty ?? item.quantity) || 1);
    if (qty < (product.moq || 1)) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        `${product.title} requires a minimum order quantity (MOQ) of ${product.moq} pcs.`,
      );
    }
    if (product.stock < qty) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        `Insufficient stock for ${product.title}. Available: ${product.stock}`,
      );
    }

    const price = product.effectivePrice;
    const lineTotal = Math.round(price * qty * 100) / 100;
    subtotal += lineTotal;
    const catDoc = product.category as unknown as { name?: string };
    const vendorDoc = product.vendor as unknown as {
      _id?: unknown;
      user?: unknown;
      shopName?: string;
      commissionRate?: number;
    } | null;

    const commissionRate = vendorDoc ? Number(vendorDoc.commissionRate ?? 10) : 0;
    const commissionAmount = vendorDoc
      ? Math.round(((lineTotal * commissionRate) / 100) * 100) / 100
      : 0;
    const vendorNetAmount = vendorDoc
      ? Math.round((lineTotal - commissionAmount) * 100) / 100
      : lineTotal;

    orderItems.push({
      product: product._id,
      ...(vendorDoc?._id ? { vendor: vendorDoc._id as TOrderItem['vendor'] } : {}),
      ...(vendorDoc?.user
        ? { vendorUser: vendorDoc.user as TOrderItem['vendorUser'] }
        : {}),
      sellerName: vendorDoc?.shopName || product.sellerName || 'Electro Official Store',
      itemStatus: 'Pending',
      commissionRate,
      commissionAmount,
      vendorNetAmount,
      creditedToWallet: false,
      title: product.title,
      image: product.frontImage,
      qty,
      price,
      categoriesLabel: catDoc?.name || 'Electronics',
    });
  }

  subtotal = Math.round(subtotal * 100) / 100;

  let discountAmount = 0;
  let couponCode = '';
  let couponId: string | undefined;
  if (typeof payload.couponCode === 'string' && payload.couponCode.trim()) {
    const code = payload.couponCode.trim().toUpperCase();
    const coupon = await Coupon.findOne({ code, isActive: true });
    if (
      coupon &&
      new Date(coupon.expiresAt).getTime() >= Date.now() &&
      coupon.usageCount < coupon.usageLimit &&
      subtotal >= coupon.minSpend
    ) {
      couponCode = coupon.code;
      couponId = String(coupon._id);
      discountAmount =
        coupon.discountType === 'percentage'
          ? Math.round(((subtotal * coupon.discountValue) / 100) * 100) / 100
          : Math.min(subtotal, coupon.discountValue);
    }
  }

  const rawMethod = String(payload.shippingMethod || 'Standard delivery');
  const lowerShip = rawMethod.toLowerCase();
  const isPickup = lowerShip.includes('pickup');
  const shippingCost = isPickup ? 0 : subtotal >= 75 ? 0 : 15;
  const shippingMethod = isPickup
    ? 'Store pickup'
    : subtotal >= 75
      ? 'Free shipping'
      : 'Standard delivery ($15)';

  const totalAmount = Math.max(
    0,
    Math.round((subtotal - discountAmount + shippingCost) * 100) / 100,
  );

  const orderNumber = `ELC-${Math.floor(1000 + Math.random() * 9000)}-${Date.now()
    .toString()
    .slice(-3)}`;

  const rawAddr = (payload.shippingAddress || {}) as Record<string, string>;
  const shippingAddress = {
    country: rawAddr.country || 'Bangladesh',
    division: rawAddr.division || rawAddr.state || 'Dhaka',
    district: rawAddr.district || rawAddr.city || 'Dhaka',
    upazila: rawAddr.upazila || rawAddr.city || 'Sadar',
    streetAddress:
      rawAddr.streetAddress ||
      [rawAddr.street1, rawAddr.street2].filter(Boolean).join(', ') ||
      'Address pending',
    postcode: rawAddr.postcode || '',
  };

  return {
    orderNumber,
    customerName,
    customerEmail,
    customerPhone,
    shippingAddress,
    shippingMethod,
    subtotal,
    shippingCost,
    discountAmount,
    totalAmount,
    couponCode,
    couponId,
    orderNotes: String(payload.orderNotes || ''),
    items: orderItems,
  };
};

async function applyOrderEffects(order: {
  items: Array<{ product: unknown; qty: number }>;
  couponCode?: string;
  user?: unknown;
  totalAmount: number;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  subtotal: number;
  shippingMethod: string;
  shippingCost: number;
  discountAmount: number;
  paymentMethod: string;
}) {
  await adjustStockForItems(order.items, 'deduct', true);

  if (order.couponCode) {
    await Coupon.findOneAndUpdate(
      { code: order.couponCode },
      { $inc: { usageCount: 1 } },
    );
  }

  if (order.user) {
    await Cart.findOneAndUpdate({ user: order.user }, { items: [] });
    await User.findByIdAndUpdate(order.user, {
      $inc: { points: Math.floor(order.totalAmount) },
    });
  }

  sendEmail({
    to: order.customerEmail,
    subject: `Electro Store - Order Confirmation #${order.orderNumber}`,
    text: `Thank you for your order #${order.orderNumber}. Total: $${order.totalAmount.toFixed(2)} (${order.paymentMethod}).`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 540px; margin: 0 auto; border: 1px solid #ebebeb; padding: 24px;">
        <h2 style="margin: 0 0 12px; color: #000000;">Order Confirmed (#${order.orderNumber})</h2>
        <p style="color: #555555; font-size: 14px;">Hi ${order.customerName},</p>
        <p style="color: #555555; font-size: 14px;">We have received your order (${order.paymentMethod}). Here is your summary:</p>
        <p style="font-size: 14px; color: #000;"><strong>Subtotal:</strong> $${order.subtotal.toFixed(2)}<br/><strong>Shipping (${order.shippingMethod}):</strong> $${order.shippingCost.toFixed(2)}<br/>${order.discountAmount > 0 ? `<strong>Discount (${order.couponCode}):</strong> -$${order.discountAmount.toFixed(2)}<br/>` : ''}<strong>Total:</strong> $${order.totalAmount.toFixed(2)}</p>
        <p style="color: #888888; font-size: 12px;">You can track this order anytime using Order ID <strong>#${order.orderNumber}</strong> and email <strong>${order.customerEmail}</strong>.</p>
      </div>
    `,
  }).catch(() => {});
}

const createOrder = async (
  payload: Record<string, unknown>,
  userId?: string,
) => {
  const token = String(payload.otpVerificationToken || '');
  if (!token) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'OTP verification is required before placing an order.',
    );
  }

  let decodedOtp: { email?: string; purpose?: string };
  try {
    decodedOtp = jwt.verify(
      token,
      config.jwt_access_secret as string,
    ) as { email?: string; purpose?: string };
  } catch {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'Order OTP verification expired. Please verify OTP again.',
    );
  }

  const draft = await prepareOrderDraft(payload);
  if (
    decodedOtp.purpose !== 'checkout_otp' ||
    decodedOtp.email !== draft.customerEmail
  ) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'OTP token does not match customer email.',
    );
  }

  const now = new Date();
  const created = await Order.create({
    orderNumber: draft.orderNumber,
    user: userId || undefined,
    customerName: draft.customerName,
    customerEmail: draft.customerEmail,
    customerPhone: draft.customerPhone,
    shippingAddress: draft.shippingAddress,
    shippingMethod: draft.shippingMethod,
    paymentMethod: 'Cash on delivery',
    paymentStatus: 'Unpaid (COD)',
    orderStatus: 'Pending',
    subtotal: draft.subtotal,
    shippingCost: draft.shippingCost,
    discountAmount: draft.discountAmount,
    totalAmount: draft.totalAmount,
    couponCode: draft.couponCode,
    otpVerified: true,
    stockDeducted: true,
    orderNotes: draft.orderNotes,
    items: draft.items,
    trackingSteps: buildTrackingSteps('Pending', now),
  });

  await applyOrderEffects({
    items: draft.items,
    couponCode: draft.couponCode,
    user: userId,
    totalAmount: draft.totalAmount,
    orderNumber: draft.orderNumber,
    customerName: draft.customerName,
    customerEmail: draft.customerEmail,
    subtotal: draft.subtotal,
    shippingMethod: draft.shippingMethod,
    shippingCost: draft.shippingCost,
    discountAmount: draft.discountAmount,
    paymentMethod: 'Cash on delivery',
  });

  return created;
};

async function adjustStockForItems(
  items: Array<{ product: unknown; qty: number }>,
  direction: 'restore' | 'deduct',
  incrementPopularity = false,
) {
  for (const item of items) {
    const product = await Product.findById(item.product);
    if (!product) continue;
    const nextStock =
      direction === 'restore'
        ? product.stock + item.qty
        : Math.max(0, product.stock - item.qty);
    await Product.findByIdAndUpdate(product._id, {
      stock: nextStock,
      outOfStock: nextStock <= 0,
      ...(direction === 'deduct' && incrementPopularity
        ? { $inc: { popularity: item.qty } }
        : {}),
    });
  }
}

async function creditVendorWalletsForOrder(orderId: string) {
  const order = await Order.findById(orderId);
  if (!order || order.paymentStatus !== 'Paid' || order.orderStatus === 'Cancelled') {
    return;
  }

  for (let idx = 0; idx < order.items.length; idx += 1) {
    const item = order.items[idx];
    const isItemDone =
      item.itemStatus === 'Completed' || order.orderStatus === 'Completed';
    if (
      !item.vendor ||
      item.creditedToWallet ||
      item.itemStatus === 'Cancelled' ||
      !isItemDone
    ) {
      continue;
    }

    const net = Number(item.vendorNetAmount ?? item.price * item.qty);
    const res = await Order.updateOne(
      { _id: order._id, [`items.${idx}.creditedToWallet`]: { $ne: true } },
      { $set: { [`items.${idx}.creditedToWallet`]: true } },
    );
    if (res.modifiedCount > 0 && net > 0) {
      await VendorProfile.findByIdAndUpdate(item.vendor, {
        $inc: { totalEarned: Math.round(net * 100) / 100 },
      });
    }
  }
}

const finalizeOnlinePaidOrder = async (
  orderId: string,
  transactionId?: string,
) => {
  const existing = await Order.findById(orderId);
  if (!existing) {
    throw new AppError(httpStatus.NOT_FOUND, 'Order not found!');
  }
  if (existing.paymentStatus === 'Paid') {
    return existing;
  }

  const nextStatus: TOrderStatus =
    existing.orderStatus === 'Pending' ? 'Processing' : existing.orderStatus;

  const updatedItems = existing.items.map((it) => ({
    ...(typeof (it as unknown as { toObject?: () => unknown }).toObject === 'function'
      ? ((it as unknown as { toObject: () => TOrderItem }).toObject())
      : it),
    itemStatus: it.itemStatus === 'Pending' ? nextStatus : it.itemStatus,
  }));

  const updated = await Order.findOneAndUpdate(
    { _id: orderId, paymentStatus: { $ne: 'Paid' } },
    {
      $set: {
        paymentStatus: 'Paid',
        orderStatus: nextStatus,
        stockDeducted: true,
        items: updatedItems,
        ...(transactionId ? { transactionId } : {}),
        trackingSteps: buildTrackingSteps(
          nextStatus,
          existing.createdAt || new Date(),
        ),
      },
    },
    { new: true },
  );

  if (!updated) {
    return (await Order.findById(orderId))!;
  }

  await applyOrderEffects({
    items: updated.items,
    couponCode: updated.couponCode,
    user: updated.user,
    totalAmount: updated.totalAmount,
    orderNumber: updated.orderNumber,
    customerName: updated.customerName,
    customerEmail: updated.customerEmail,
    subtotal: updated.subtotal,
    shippingMethod: updated.shippingMethod,
    shippingCost: updated.shippingCost,
    discountAmount: updated.discountAmount,
    paymentMethod: updated.paymentMethod,
  });

  return updated;
};

const getMyOrders = async (userId: string, email: string) => {
  return Order.find({
    $or: [{ user: userId }, { customerEmail: email.toLowerCase() }],
  })
    .populate('items.product', 'slug')
    .sort('-createdAt');
};

const cancelMyOrder = async (userId: string, email: string, orderId: string) => {
  const order = await Order.findOne({
    _id: orderId,
    $or: [{ user: userId }, { customerEmail: email.toLowerCase() }],
  });
  if (!order) {
    throw new AppError(httpStatus.NOT_FOUND, 'Order not found!');
  }
  if (order.orderStatus !== 'Pending' && order.orderStatus !== 'Processing') {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'Only Pending or Processing orders can be cancelled.',
    );
  }
  order.orderStatus = 'Cancelled';
  order.trackingSteps = buildTrackingSteps('Cancelled', order.createdAt || new Date());
  const shouldRestore = order.stockDeducted !== false;
  if (shouldRestore) {
    order.stockDeducted = false;
  }
  await order.save();
  if (shouldRestore) {
    await adjustStockForItems(order.items, 'restore');
  }
  return order;
};

const trackOrder = async (orderNumber: string, email: string) => {
  const normalizedNum = orderNumber.replace(/^#/, '').trim();
  const order = await Order.findOne({
    orderNumber: { $regex: `^${normalizedNum}$`, $options: 'i' },
    customerEmail: email.trim().toLowerCase(),
  });
  if (!order) {
    throw new AppError(
      httpStatus.NOT_FOUND,
      'No order matched that Order ID and Billing Email.',
    );
  }
  return order;
};

const getAllOrdersAdmin = async (query: Record<string, unknown>) => {
  const filter: Record<string, unknown> = {};
  if (typeof query.status === 'string' && query.status !== 'All') {
    filter.orderStatus = query.status;
  }
  if (typeof query.searchTerm === 'string' && query.searchTerm.trim()) {
    const q = query.searchTerm.trim();
    filter.$or = [
      { orderNumber: { $regex: q, $options: 'i' } },
      { customerName: { $regex: q, $options: 'i' } },
      { customerEmail: { $regex: q, $options: 'i' } },
      { customerPhone: { $regex: q, $options: 'i' } },
    ];
  }
  return Order.find(filter).sort('-createdAt');
};

const updateOrderStatusAdmin = async (
  id: string,
  payload: { orderStatus?: TOrderStatus; paymentStatus?: TPaymentStatus },
) => {
  const order = await Order.findById(id);
  if (!order) {
    throw new AppError(httpStatus.NOT_FOUND, 'Order not found!');
  }

  const prevStatus = order.orderStatus;
  if (payload.orderStatus && payload.orderStatus !== prevStatus) {
    order.orderStatus = payload.orderStatus;
    order.trackingSteps = buildTrackingSteps(
      payload.orderStatus,
      order.createdAt || new Date(),
    );
    if (prevStatus !== 'Cancelled' && payload.orderStatus === 'Cancelled') {
      if (order.stockDeducted !== false) {
        await adjustStockForItems(order.items, 'restore');
        order.stockDeducted = false;
      }
      order.items.forEach((it) => {
        it.itemStatus = 'Cancelled';
      });
    } else if (
      prevStatus === 'Cancelled' &&
      payload.orderStatus !== 'Cancelled'
    ) {
      if (!order.stockDeducted) {
        await adjustStockForItems(order.items, 'deduct');
        order.stockDeducted = true;
      }
      order.items.forEach((it) => {
        it.itemStatus = payload.orderStatus;
      });
    } else {
      order.items.forEach((it) => {
        if (it.itemStatus !== 'Cancelled') {
          it.itemStatus = payload.orderStatus;
        }
      });
    }
    if (
      payload.orderStatus === 'Completed' &&
      order.paymentMethod === 'Cash on delivery' &&
      order.paymentStatus === 'Unpaid (COD)' &&
      !payload.paymentStatus
    ) {
      order.paymentStatus = 'Paid';
    }
  }
  if (payload.paymentStatus) {
    order.paymentStatus = payload.paymentStatus;
  }
  await order.save();
  await creditVendorWalletsForOrder(String(order._id));
  return order;
};

const getVendorOrders = async (
  userId: string,
  query: Record<string, unknown>,
) => {
  const vendor = await VendorProfile.findOne({ user: userId });
  if (!vendor) {
    throw new AppError(httpStatus.NOT_FOUND, 'Vendor store profile not found.');
  }

  const filter: Record<string, unknown> = { 'items.vendor': vendor._id };
  if (typeof query.searchTerm === 'string' && query.searchTerm.trim()) {
    const q = query.searchTerm.trim();
    filter.$or = [
      { orderNumber: { $regex: q, $options: 'i' } },
      { customerName: { $regex: q, $options: 'i' } },
      { customerPhone: { $regex: q, $options: 'i' } },
    ];
  }

  const orders = await Order.find(filter).sort('-createdAt');
  return orders
    .map((o) => {
      const vendorItems = o.items.filter(
        (it) => String(it.vendor) === String(vendor._id),
      );
      const vendorSubtotal = vendorItems.reduce((s, it) => s + it.price * it.qty, 0);
      const vendorCommission = vendorItems.reduce(
        (s, it) => s + Number(it.commissionAmount || 0),
        0,
      );
      const vendorNet = vendorItems.reduce(
        (s, it) => s + Number(it.vendorNetAmount ?? it.price * it.qty),
        0,
      );
      const vendorOrderStatus =
        vendorItems[0]?.itemStatus || o.orderStatus;

      return {
        _id: o._id,
        orderNumber: o.orderNumber,
        customerName: o.customerName,
        customerEmail: o.customerEmail,
        customerPhone: o.customerPhone,
        shippingAddress: o.shippingAddress,
        shippingMethod: o.shippingMethod,
        paymentMethod: o.paymentMethod,
        paymentStatus: o.paymentStatus,
        orderStatus: o.orderStatus,
        vendorOrderStatus,
        vendorSubtotal: Math.round(vendorSubtotal * 100) / 100,
        vendorCommission: Math.round(vendorCommission * 100) / 100,
        vendorNet: Math.round(vendorNet * 100) / 100,
        items: vendorItems,
        createdAt: o.createdAt,
      };
    })
    .filter((o) =>
      typeof query.status === 'string' && query.status !== 'All'
        ? o.vendorOrderStatus === query.status
        : true,
    );
};

const updateVendorOrderStatus = async (
  userId: string,
  orderId: string,
  nextStatus: 'Processing' | 'Shipped' | 'Completed',
) => {
  const vendor = await VendorProfile.findOne({ user: userId });
  if (!vendor) {
    throw new AppError(httpStatus.NOT_FOUND, 'Vendor store profile not found.');
  }

  const order = await Order.findOne({ _id: orderId, 'items.vendor': vendor._id });
  if (!order) {
    throw new AppError(httpStatus.NOT_FOUND, 'Order not found for your store.');
  }
  if (order.orderStatus === 'Cancelled') {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'Cannot update a cancelled order.',
    );
  }

  order.items.forEach((it) => {
    if (String(it.vendor) === String(vendor._id) && it.itemStatus !== 'Cancelled') {
      it.itemStatus = nextStatus;
    }
  });

  const activeItems = order.items.filter((it) => it.itemStatus !== 'Cancelled');
  const statusRank: Record<TOrderStatus, number> = {
    Pending: 0,
    Processing: 1,
    Shipped: 2,
    Completed: 3,
    Cancelled: 4,
  };
  if (activeItems.length > 0) {
    const minRank = Math.min(
      ...activeItems.map((it) => statusRank[it.itemStatus || 'Pending'] ?? 0),
    );
    const derived = (
      Object.keys(statusRank) as TOrderStatus[]
    ).find((k) => statusRank[k] === minRank);
    if (derived && derived !== order.orderStatus) {
      order.orderStatus = derived;
      order.trackingSteps = buildTrackingSteps(
        derived,
        order.createdAt || new Date(),
      );
    }
  }

  if (
    order.orderStatus === 'Completed' &&
    order.paymentMethod === 'Cash on delivery' &&
    order.paymentStatus === 'Unpaid (COD)'
  ) {
    order.paymentStatus = 'Paid';
  }

  await order.save();
  await creditVendorWalletsForOrder(String(order._id));
  return order;
};

const getAdminOverviewAnalytics = async () => {
  const [orders, products, categories, brands, usersCount] = await Promise.all([
    Order.find().sort('-createdAt'),
    Product.find({ isDeleted: false }),
    Category.find({ isDeleted: false }),
    Brand.find({ isDeleted: false }),
    User.countDocuments({ isDeleted: false }),
  ]);

  const validOrders = orders.filter((o) => o.orderStatus !== 'Cancelled');
  const totalRevenue = validOrders.reduce((s, o) => s + o.totalAmount, 0);

  return {
    stats: {
      totalRevenue,
      totalOrders: orders.length,
      pendingOrders: orders.filter(
        (o) => o.orderStatus === 'Pending' || o.orderStatus === 'Processing',
      ).length,
      totalProducts: products.length,
      totalCategories: categories.length,
      totalBrands: brands.length,
      totalUsers: usersCount,
    },
    recentOrders: orders.slice(0, 5),
    lowStockProducts: products
      .filter((p) => p.stock <= 8)
      .sort((a, b) => a.stock - b.stock)
      .slice(0, 5),
  };
};

export const OrderServices = {
  buildTrackingSteps,
  prepareOrderDraft,
  finalizeOnlinePaidOrder,
  sendCheckoutOtp,
  verifyCheckoutOtp,
  createOrder,
  getMyOrders,
  cancelMyOrder,
  trackOrder,
  getAllOrdersAdmin,
  updateOrderStatusAdmin,
  getVendorOrders,
  updateVendorOrderStatus,
  getAdminOverviewAnalytics,
};
