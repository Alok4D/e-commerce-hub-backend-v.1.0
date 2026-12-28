import { Types } from 'mongoose';

export type THomeSectionKey =
  | 'deals'
  | 'latest'
  | 'top-rating'
  | 'best-selling'
  | 'laptops'
  | 'mobiles'
  | 'tv-theater'
  | 'hot-accessories'
  | 'elehaus-daily-deals'
  | 'elehaus-daily-audio'
  | 'elehaus-daily-gaming'
  | 'elehaus-daily-headphone'
  | 'elehaus-bestseller-audio'
  | 'elehaus-bestseller-gaming'
  | 'elehaus-bestseller-headphone';

export interface TProduct {
  _id?: Types.ObjectId;
  sku: string;
  title: string;
  slug: string;
  category: Types.ObjectId;
  subcategory?: string;
  brand: Types.ObjectId;
  vendor?: Types.ObjectId;
  ownerUser?: Types.ObjectId;
  vendorSlug?: string;
  sellerName: string;
  verifiedSeller: boolean;
  regularPrice: number;
  salePrice?: number;
  effectivePrice: number;
  priceRangeText?: string;
  discountBadge?: string;
  stock: number;
  outOfStock: boolean;
  moq: number;
  warranty: string;
  frontImage: string;
  backImage: string;
  images: string[];
  description: string;
  specs: string[];
  tags: string[];
  colors: string[];
  storageOptions: string[];
  homeSections: THomeSectionKey[];
  sectionOrder?: Record<string, number>;
  badgeLabel?: string;
  dealEndsAt?: Date;
  rating: number;
  reviewsCount: number;
  popularity: number;
  status: 'published' | 'pending_approval' | 'rejected' | 'draft';
  rejectionReason?: string;
  isHot: boolean;
  fbPostId?: string;
  fbPostUrl?: string;
  fbPostedAt?: Date;
  fbLastCaption?: string;
  isDeleted: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
