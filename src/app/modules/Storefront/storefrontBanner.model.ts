import { Schema, model } from 'mongoose';

export interface TStorefrontBanner {
  key: string;
  slot: 'hero' | 'dual' | 'super-value' | 'showcase' | 'qled';
  title: string;
  subtitle?: string;
  accentWord?: string;
  accentColor?: string;
  ctaLabel?: string;
  ctaHref: string;
  image: string;
  sortOrder: number;
  isActive: boolean;
}

const storefrontBannerSchema = new Schema<TStorefrontBanner>(
  {
    key: { type: String, required: true, unique: true, trim: true },
    slot: {
      type: String,
      enum: ['hero', 'dual', 'super-value', 'showcase', 'qled'],
      required: true,
    },
    title: { type: String, required: true },
    subtitle: { type: String, default: '' },
    accentWord: { type: String, default: '' },
    accentColor: { type: String, default: '' },
    ctaLabel: { type: String, default: 'Shop Now' },
    ctaHref: { type: String, default: '/shop' },
    image: { type: String, required: true },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const StorefrontBanner = model<TStorefrontBanner>(
  'StorefrontBanner',
  storefrontBannerSchema,
);
