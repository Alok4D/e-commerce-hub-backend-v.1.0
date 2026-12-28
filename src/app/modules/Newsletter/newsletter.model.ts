import { Schema, model } from 'mongoose';

export interface TNewsletterSubscriber {
  email: string;
  source: string;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const newsletterSubscriberSchema = new Schema<TNewsletterSubscriber>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    source: {
      type: String,
      default: 'elehaus-footer',
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

export const NewsletterSubscriber = model<TNewsletterSubscriber>(
  'NewsletterSubscriber',
  newsletterSubscriberSchema,
);
