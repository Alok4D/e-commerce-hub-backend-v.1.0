import { Types } from 'mongoose';

export interface TAddress {
  _id?: Types.ObjectId;
  user: Types.ObjectId;
  label: string;
  fullName: string;
  phone: string;
  division: string;
  district: string;
  upazila: string;
  streetAddress: string;
  isDefault: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
