import { Schema, model, Types } from 'mongoose';

export interface TWishlist {
  user: Types.ObjectId;
  products: Types.ObjectId[];
}

const wishlistSchema = new Schema<TWishlist>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    products: {
      type: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
      default: [],
    },
  },
  { timestamps: true },
);

export const Wishlist = model<TWishlist>('Wishlist', wishlistSchema);
