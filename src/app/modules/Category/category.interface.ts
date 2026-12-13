import { Types } from 'mongoose';

export interface TCategory {
  _id?: Types.ObjectId;
  name: string;
  slug: string;
  image: string;
  icon?: string;
  subcategories: string[];
  featured: boolean;
  showInHeader: boolean;
  sortOrder: number;
  isDeleted: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
