import { Types } from 'mongoose';

export interface TBrand {
  _id?: Types.ObjectId;
  name: string;
  slug: string;
  logo: string;
  website?: string;
  isActive: boolean;
  isDeleted: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
