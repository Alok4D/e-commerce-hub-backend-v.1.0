import { Schema, model } from 'mongoose';
import { TCategory } from './category.interface';

const categorySchema = new Schema<TCategory>(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, 'Category slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    image: {
      type: String,
      default: '/images/shop/cat-accessories.jpg',
    },
    icon: {
      type: String,
      default: '',
    },
    subcategories: {
      type: [String],
      default: [],
    },
    featured: {
      type: Boolean,
      default: false,
    },
    showInHeader: {
      type: Boolean,
      default: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

export const Category = model<TCategory>('Category', categorySchema);
