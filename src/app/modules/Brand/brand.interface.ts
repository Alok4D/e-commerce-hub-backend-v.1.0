import { Types } from 'mongoose';

export type TBrandGroup = 'digic' | 'elehaus' | 'both';

export interface TBrand {
  _id?: Types.ObjectId;
  name: string;
  slug: string;
  logo: string;
  website?: string;
  brandGroup?: TBrandGroup;
  sortOrder?: number;
  isActive: boolean;
  isDeleted: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
