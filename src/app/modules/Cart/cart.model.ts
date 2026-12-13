import { Schema, model, Types } from 'mongoose';

export interface TCartItem {
  product: Types.ObjectId;
  quantity: number;
  selectedColor?: string;
  selectedStorage?: string;
}

export interface TCart {
  _id?: Types.ObjectId;
  user: Types.ObjectId;
  items: TCartItem[];
  updatedAt?: Date;
}

const cartItemSchema = new Schema<TCartItem>(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    selectedColor: { type: String, default: '' },
    selectedStorage: { type: String, default: '' },
  },
  { _id: false },
);

const cartSchema = new Schema<TCart>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    items: {
      type: [cartItemSchema],
      default: [],
    },
  },
  { timestamps: true },
);

export const Cart = model<TCart>('Cart', cartSchema);
