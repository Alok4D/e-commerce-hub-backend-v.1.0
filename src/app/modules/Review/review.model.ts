import { Schema, model, Types } from 'mongoose';

export interface TReview {
  product: Types.ObjectId;
  user?: Types.ObjectId;
  customerName: string;
  customerEmail: string;
  rating: number;
  comment: string;
  status: 'approved' | 'pending' | 'hidden';
  adminReply?: string;
}

const reviewSchema = new Schema<TReview>(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    user: { type: Schema.Types.ObjectId, ref: 'User' },
    customerName: { type: String, required: true, trim: true },
    customerEmail: { type: String, required: true, lowercase: true, trim: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['approved', 'pending', 'hidden'],
      default: 'approved',
    },
    adminReply: { type: String, default: '' },
  },
  { timestamps: true },
);

export const Review = model<TReview>('Review', reviewSchema);
