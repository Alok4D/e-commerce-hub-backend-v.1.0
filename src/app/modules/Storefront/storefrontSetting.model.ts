import { Schema, model } from 'mongoose';

export type THeroVariant = 'home10' | 'home6' | 'home2' | 'both';

export interface TStorefrontSetting {
  key: string;
  heroVariant: THeroVariant;
}

const storefrontSettingSchema = new Schema<TStorefrontSetting>(
  {
    key: { type: String, required: true, unique: true, default: 'default' },
    heroVariant: {
      type: String,
      enum: ['home10', 'home6', 'home2', 'both'],
      default: 'home2',
    },
  },
  { timestamps: true },
);

export const StorefrontSetting = model<TStorefrontSetting>(
  'StorefrontSetting',
  storefrontSettingSchema,
);
