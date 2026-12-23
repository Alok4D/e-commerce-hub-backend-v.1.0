import { Schema, model } from 'mongoose';

export type THeroVariant = 'home10' | 'home6' | 'home2' | 'both';
export type TProductCardVariant = 'digic' | 'elehaus';

export interface TStorefrontSetting {
  key: string;
  heroVariant: THeroVariant;
  productCardVariant: TProductCardVariant;
}

const storefrontSettingSchema = new Schema<TStorefrontSetting>(
  {
    key: { type: String, required: true, unique: true, default: 'default' },
    heroVariant: {
      type: String,
      enum: ['home10', 'home6', 'home2', 'both'],
      default: 'home2',
    },
    productCardVariant: {
      type: String,
      enum: ['digic', 'elehaus'],
      default: 'elehaus',
    },
  },
  { timestamps: true },
);

export const StorefrontSetting = model<TStorefrontSetting>(
  'StorefrontSetting',
  storefrontSettingSchema,
);
