import { Schema, model, Types } from 'mongoose';

export type TVendorStatus = 'pending' | 'approved' | 'rejected' | 'suspended';
export type TPayoutMethod = 'bKash' | 'Nagad' | 'Bank';
export type TPayoutStatus = 'pending' | 'paid' | 'rejected';

export interface TVendorProfile {
  _id?: Types.ObjectId;
  user: Types.ObjectId;
  shopName: string;
  shopSlug: string;
  shopLogo: string;
  shopBanner: string;
  description: string;
  businessPhone: string;
  businessAddress: string;
  payoutMethod: TPayoutMethod;
  payoutAccount: string;
  status: TVendorStatus;
  rejectionReason: string;
  verifiedBadge: boolean;
  commissionRate: number;
  totalEarned: number;
  totalWithdrawn: number;
  pendingPayout: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface TPayoutRequest {
  _id?: Types.ObjectId;
  vendor: Types.ObjectId;
  user: Types.ObjectId;
  amount: number;
  payoutMethod: TPayoutMethod;
  payoutAccount: string;
  status: TPayoutStatus;
  transactionRef: string;
  adminNote: string;
  processedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

const vendorProfileSchema = new Schema<TVendorProfile>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    shopName: { type: String, required: true, trim: true },
    shopSlug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    shopLogo: { type: String, default: '' },
    shopBanner: { type: String, default: '' },
    description: { type: String, default: '' },
    businessPhone: { type: String, default: '', trim: true },
    businessAddress: { type: String, default: '', trim: true },
    payoutMethod: {
      type: String,
      enum: ['bKash', 'Nagad', 'Bank'],
      default: 'bKash',
    },
    payoutAccount: { type: String, default: '', trim: true },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'suspended'],
      default: 'pending',
      index: true,
    },
    rejectionReason: { type: String, default: '' },
    verifiedBadge: { type: Boolean, default: false },
    commissionRate: { type: Number, default: 10, min: 0, max: 50 },
    totalEarned: { type: Number, default: 0, min: 0 },
    totalWithdrawn: { type: Number, default: 0, min: 0 },
    pendingPayout: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

const payoutRequestSchema = new Schema<TPayoutRequest>(
  {
    vendor: {
      type: Schema.Types.ObjectId,
      ref: 'VendorProfile',
      required: true,
      index: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    amount: { type: Number, required: true, min: 1 },
    payoutMethod: {
      type: String,
      enum: ['bKash', 'Nagad', 'Bank'],
      required: true,
    },
    payoutAccount: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['pending', 'paid', 'rejected'],
      default: 'pending',
      index: true,
    },
    transactionRef: { type: String, default: '', trim: true },
    adminNote: { type: String, default: '', trim: true },
    processedAt: { type: Date },
  },
  { timestamps: true },
);

export const VendorProfile = model<TVendorProfile>(
  'VendorProfile',
  vendorProfileSchema,
);

export const PayoutRequest = model<TPayoutRequest>(
  'PayoutRequest',
  payoutRequestSchema,
);
