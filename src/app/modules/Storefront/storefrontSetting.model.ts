import { Schema, model } from 'mongoose';

export type THeroVariant = 'home10' | 'home6' | 'home2' | 'both';
export type TProductCardVariant = 'digic' | 'elehaus';

export interface TStorefrontFooterSetting {
  newsletterTitle?: string;
  newsletterSubtitle?: string;
  appDesc?: string;
  contactEmail?: string;
  contactAddressLine1?: string;
  contactAddressLine2?: string;
  contactPhones?: string[];
  copyrightBrand?: string;
}

export interface TStorefrontSetting {
  key: string;
  heroVariant: THeroVariant;
  productCardVariant: TProductCardVariant;
  footer?: TStorefrontFooterSetting;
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
    footer: {
      newsletterTitle: {
        type: String,
        default: 'Join our newsletter & 10% Off',
      },
      newsletterSubtitle: {
        type: String,
        default: 'Sign up for our newsletter to get up-to-date from us',
      },
      appDesc: {
        type: String,
        default:
          'Elehaus App is now available on App Store & Google Play. Get it now.',
      },
      contactEmail: { type: String, default: 'demo@example.com' },
      contactAddressLine1: {
        type: String,
        default: 'Your address goes here.',
      },
      contactAddressLine2: { type: String, default: '123, Address.' },
      contactPhones: {
        type: [String],
        default: ['+ 0 123 456 789', '+ 0 129 456 789'],
      },
      copyrightBrand: { type: String, default: 'Electro' },
    },
  },
  { timestamps: true },
);

export const StorefrontSetting = model<TStorefrontSetting>(
  'StorefrontSetting',
  storefrontSettingSchema,
);
