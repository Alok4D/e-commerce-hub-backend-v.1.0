import { Schema, model, Types } from 'mongoose';

export type TOrderStatus =
  | 'Pending'
  | 'Processing'
  | 'Shipped'
  | 'Completed'
  | 'Cancelled';

export type TPaymentStatus =
  | 'Paid'
  | 'Unpaid (COD)'
  | 'Pending'
  | 'Failed'
  | 'Refunded';

export interface TOrderItem {
  product: Types.ObjectId;
  vendor?: Types.ObjectId;
  vendorUser?: Types.ObjectId;
  sellerName?: string;
  itemStatus?: TOrderStatus;
  commissionRate?: number;
  commissionAmount?: number;
  vendorNetAmount?: number;
  creditedToWallet?: boolean;
  title: string;
  image: string;
  qty: number;
  price: number;
  categoriesLabel: string;
}

export interface TTrackingStep {
  label: string;
  date: string;
  done: boolean;
}

export interface TOrder {
  _id?: Types.ObjectId;
  orderNumber: string;
  user?: Types.ObjectId;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: {
    country?: string;
    division: string;
    district: string;
    upazila: string;
    streetAddress: string;
    postcode?: string;
  };
  shippingMethod: string;
  paymentMethod:
    | 'Stripe'
    | 'SSLCommerz'
    | 'PayPal'
    | 'Direct bank transfer'
    | 'Check payments'
    | 'Cash on delivery';
  paymentStatus: TPaymentStatus;
  orderStatus: TOrderStatus;
  subtotal: number;
  shippingCost: number;
  discountAmount: number;
  totalAmount: number;
  couponCode?: string;
  otpVerified: boolean;
  transactionId?: string;
  stripeSessionId?: string;
  stockDeducted?: boolean;
  orderNotes?: string;
  items: TOrderItem[];
  trackingSteps: TTrackingStep[];
  createdAt?: Date;
  updatedAt?: Date;
}

const orderItemSchema = new Schema<TOrderItem>(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    vendor: { type: Schema.Types.ObjectId, ref: 'VendorProfile', index: true },
    vendorUser: { type: Schema.Types.ObjectId, ref: 'User' },
    sellerName: { type: String, default: 'Electro Official Store' },
    itemStatus: {
      type: String,
      enum: ['Pending', 'Processing', 'Shipped', 'Completed', 'Cancelled'],
      default: 'Pending',
    },
    commissionRate: { type: Number, default: 0 },
    commissionAmount: { type: Number, default: 0 },
    vendorNetAmount: { type: Number, default: 0 },
    creditedToWallet: { type: Boolean, default: false },
    title: { type: String, required: true },
    image: { type: String, required: true },
    qty: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
    categoriesLabel: { type: String, default: 'Electronics' },
  },
  { _id: false },
);

const trackingStepSchema = new Schema<TTrackingStep>(
  {
    label: { type: String, required: true },
    date: { type: String, default: '' },
    done: { type: Boolean, default: false },
  },
  { _id: false },
);

const orderSchema = new Schema<TOrder>(
  {
    orderNumber: { type: String, required: true, unique: true, trim: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    customerName: { type: String, required: true, trim: true },
    customerEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    customerPhone: { type: String, required: true, trim: true },
    shippingAddress: {
      country: { type: String, default: 'Bangladesh' },
      division: { type: String, required: true },
      district: { type: String, required: true },
      upazila: { type: String, required: true },
      streetAddress: { type: String, required: true },
      postcode: { type: String, default: '' },
    },
    shippingMethod: { type: String, default: 'Free Shipping' },
    paymentMethod: {
      type: String,
      enum: [
        'Stripe',
        'SSLCommerz',
        'PayPal',
        'Direct bank transfer',
        'Check payments',
        'Cash on delivery',
      ],
      default: 'Cash on delivery',
    },
    paymentStatus: {
      type: String,
      enum: ['Paid', 'Unpaid (COD)', 'Pending', 'Failed', 'Refunded'],
      default: 'Unpaid (COD)',
    },
    orderStatus: {
      type: String,
      enum: ['Pending', 'Processing', 'Shipped', 'Completed', 'Cancelled'],
      default: 'Pending',
    },
    subtotal: { type: Number, required: true, min: 0 },
    shippingCost: { type: Number, default: 0, min: 0 },
    discountAmount: { type: Number, default: 0, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    couponCode: { type: String, default: '' },
    otpVerified: { type: Boolean, default: false },
    transactionId: { type: String, default: '' },
    stripeSessionId: { type: String, default: '', index: true },
    stockDeducted: { type: Boolean, default: true },
    orderNotes: { type: String, default: '' },
    items: { type: [orderItemSchema], required: true },
    trackingSteps: { type: [trackingStepSchema], default: [] },
  },
  { timestamps: true },
);

export const Order = model<TOrder>('Order', orderSchema);

const checkoutOtpSchema = new Schema(
  {
    email: { type: String, required: true, lowercase: true, trim: true },
    otpHash: { type: String, required: true },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
  },
  { timestamps: true },
);

export const CheckoutOtp = model('CheckoutOtp', checkoutOtpSchema);
