import bcrypt from 'bcrypt';
import { Schema, model } from 'mongoose';
import config from '../../config';
import { AUTH_PROVIDER, USER_STATUS } from './user.constant';
import { TResetOtp, TUser, UserModel } from './user.interface';

const resetOtpSchema = new Schema<TResetOtp>(
  {
    hash: {
      type: String,
      default: null,
    },
    expiresAt: {
      type: Date,
      default: null,
    },
    attempts: {
      type: Number,
      default: 0,
    },
    lastSentAt: {
      type: Date,
      default: null,
    },
  },
  { _id: false },
);

const userSchema = new Schema<TUser, UserModel>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      select: false,
    },
    phone: {
      type: String,
      trim: true,
    },
    avatar: {
      type: String,
      default: '',
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
      default: 'Male',
    },
    dateOfBirth: {
      type: String,
      default: '',
    },
    memberTier: {
      type: String,
      default: 'Standard',
    },
    points: {
      type: Number,
      default: 0,
    },
    role: {
      type: String,
      enum: ['user', 'vendor', 'admin'],
      default: 'user',
    },
    authProvider: {
      type: String,
      enum: AUTH_PROVIDER,
      default: 'local',
    },
    googleId: {
      type: String,
    },
    status: {
      type: String,
      enum: USER_STATUS,
      default: 'active',
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    passwordChangedAt: {
      type: Date,
    },
    tokensInvalidBefore: {
      type: Date,
    },
    resetOtp: {
      type: resetOtpSchema,
      select: false,
      default: () => ({
        hash: null,
        expiresAt: null,
        attempts: 0,
        lastSentAt: null,
      }),
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        const sanitized = ret as Record<string, unknown>;
        delete sanitized.password;
        delete sanitized.resetOtp;
        delete sanitized.__v;
        return sanitized;
      },
    },
  },
);

// Only hash password when it has been created or modified
userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) {
    return next();
  }

  this.password = await bcrypt.hash(
    this.password,
    Number(config.bcrypt_salt_rounds),
  );
  next();
});

userSchema.statics.isUserExistsByEmail = async function (email: string) {
  return await User.findOne({ email: email.toLowerCase().trim() }).select(
    '+password',
  );
};

userSchema.statics.isPasswordMatched = async function (
  plainTextPassword: string,
  hashedPassword: string,
) {
  return await bcrypt.compare(plainTextPassword, hashedPassword);
};

userSchema.statics.isJWTIssuedBeforePasswordChanged = function (
  passwordChangedTimestamp: Date,
  jwtIssuedTimestamp: number,
) {
  const passwordChangedTime = Math.floor(
    new Date(passwordChangedTimestamp).getTime() / 1000,
  );
  return passwordChangedTime > jwtIssuedTimestamp;
};

export const User = model<TUser, UserModel>('User', userSchema);
