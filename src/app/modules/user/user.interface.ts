/* eslint-disable no-unused-vars */
import { Model, Types } from 'mongoose';
import { USER_ROLE } from './user.constant';

export type TUserRole = keyof typeof USER_ROLE;
export type TUserStatus = 'active' | 'blocked';
export type TAuthProvider = 'local' | 'google';

export interface TResetOtp {
  hash?: string | null;
  expiresAt?: Date | null;
  attempts: number;
  lastSentAt?: Date | null;
}

export interface TUser {
  _id?: Types.ObjectId;
  name: string;
  email: string;
  password?: string;
  phone?: string;
  avatar?: string;
  role: TUserRole;
  authProvider: TAuthProvider;
  googleId?: string;
  status: TUserStatus;
  isEmailVerified: boolean;
  isDeleted: boolean;
  passwordChangedAt?: Date;
  resetOtp?: TResetOtp;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface UserModel extends Model<TUser> {
  isUserExistsByEmail(
    email: string,
  ): Promise<(TUser & { _id: Types.ObjectId }) | null>;
  isPasswordMatched(
    plainTextPassword: string,
    hashedPassword: string,
  ): Promise<boolean>;
  isJWTIssuedBeforePasswordChanged(
    passwordChangedTimestamp: Date,
    jwtIssuedTimestamp: number,
  ): boolean;
}
