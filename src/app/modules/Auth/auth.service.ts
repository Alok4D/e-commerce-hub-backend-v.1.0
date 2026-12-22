import bcrypt from 'bcrypt';
import httpStatus from 'http-status';
import jwt, { JwtPayload } from 'jsonwebtoken';
import config from '../../config';
import AppError from '../../errors/AppError';
import {
  generateOtp,
  hashOtp,
  OTP_MAX_ATTEMPTS,
  OTP_RESEND_COOLDOWN_SECONDS,
  verifyOtpHash,
} from '../../utlis/otp';
import { sendOtpEmail } from '../../utlis/sendEmail';
import { USER_ROLE } from '../user/user.constant';
import { TUser } from '../user/user.interface';
import { User } from '../user/user.model';
import { VendorProfile } from '../Vendor/vendor.model';
import { generateUniqueShopSlug } from '../Vendor/vendor.service';
import {
  TChangePassword,
  TForgotPassword,
  TGoogleLogin,
  TJwtPayload,
  TLoginUser,
  TRegisterUser,
  TRegisterVendor,
  TResetPassword,
  TVerifyOtp,
} from './auth.interface';
import { createToken, verifyGoogleIdToken } from './auth.utlis';

const buildAuthTokens = (user: TUser & { _id: unknown }) => {
  const jwtPayload: TJwtPayload = {
    userId: String(user._id),
    email: user.email,
    role: user.role,
  };

  const accessToken = createToken(
    jwtPayload,
    config.jwt_access_secret as string,
    config.jwt_access_expires_in as string,
  );

  const refreshToken = createToken(
    jwtPayload,
    config.jwt_refresh_secret as string,
    config.jwt_refresh_expires_in as string,
  );

  return { accessToken, refreshToken };
};

const registerUser = async (payload: TRegisterUser) => {
  const normalizedEmail = payload.email.toLowerCase().trim();
  const displayName = (payload.name || payload.fullName || '').trim();

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new AppError(
      httpStatus.CONFLICT,
      'An account with this email already exists!',
    );
  }

  const createdUser = await User.create({
    name: displayName,
    email: normalizedEmail,
    password: payload.password,
    role: USER_ROLE.user,
    authProvider: 'local',
    status: 'active',
    isEmailVerified: false,
  });

  const user = await User.findById(createdUser._id);
  if (!user) {
    throw new AppError(
      httpStatus.INTERNAL_SERVER_ERROR,
      'Failed to create user account!',
    );
  }

  const { accessToken, refreshToken } = buildAuthTokens(user);

  return {
    accessToken,
    refreshToken,
    user,
  };
};

const registerVendor = async (payload: TRegisterVendor) => {
  const normalizedEmail = payload.email.toLowerCase().trim();
  const displayName = (payload.name || payload.fullName || '').trim();
  const shopName = payload.shopName.trim();

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new AppError(
      httpStatus.CONFLICT,
      'An account with this email already exists!',
    );
  }

  const shopSlug = await generateUniqueShopSlug(shopName);

  const createdUser = await User.create({
    name: displayName,
    email: normalizedEmail,
    password: payload.password,
    phone: payload.businessPhone || '',
    role: USER_ROLE.vendor,
    authProvider: 'local',
    status: 'active',
    isEmailVerified: false,
  });

  try {
    await VendorProfile.create({
      user: createdUser._id,
      shopName,
      shopSlug,
      businessPhone: payload.businessPhone || '',
      businessAddress: payload.businessAddress || '',
      description: payload.description || '',
      status: 'pending',
      verifiedBadge: false,
      commissionRate: 10,
    });
  } catch (err) {
    await User.findByIdAndDelete(createdUser._id).catch(() => null);
    throw err;
  }

  const user = await User.findById(createdUser._id);
  if (!user) {
    throw new AppError(
      httpStatus.INTERNAL_SERVER_ERROR,
      'Failed to create vendor account!',
    );
  }

  const { accessToken, refreshToken } = buildAuthTokens(user);

  return {
    accessToken,
    refreshToken,
    user,
  };
};

const loginUser = async (payload: TLoginUser) => {
  const normalizedEmail = payload.email.toLowerCase().trim();
  const userWithPassword = await User.isUserExistsByEmail(normalizedEmail);

  if (!userWithPassword || userWithPassword.isDeleted) {
    throw new AppError(
      httpStatus.UNAUTHORIZED,
      'Invalid email or password!',
    );
  }

  if (userWithPassword.status === 'blocked') {
    throw new AppError(
      httpStatus.FORBIDDEN,
      'Your account has been blocked. Please contact support.',
    );
  }

  if (!userWithPassword.password) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'This account uses Google Sign-In. Please continue with Google or reset your password.',
    );
  }

  const isMatched = await User.isPasswordMatched(
    payload.password,
    userWithPassword.password,
  );

  if (!isMatched) {
    throw new AppError(
      httpStatus.UNAUTHORIZED,
      'Invalid email or password!',
    );
  }

  const sanitizedUser = await User.findById(userWithPassword._id);
  if (!sanitizedUser) {
    throw new AppError(httpStatus.NOT_FOUND, 'User not found!');
  }

  const { accessToken, refreshToken } = buildAuthTokens(sanitizedUser);

  return {
    accessToken,
    refreshToken,
    user: sanitizedUser,
  };
};

const googleLogin = async (payload: TGoogleLogin) => {
  const googleProfile = await verifyGoogleIdToken(payload.idToken);

  let user = await User.findOne({ email: googleProfile.email });

  if (!user) {
    user = await User.create({
      name: googleProfile.name,
      email: googleProfile.email,
      avatar: googleProfile.avatar,
      googleId: googleProfile.googleId,
      role: USER_ROLE.user,
      authProvider: 'google',
      status: 'active',
      isEmailVerified: true,
    });
  } else {
    if (user.isDeleted) {
      throw new AppError(
        httpStatus.FORBIDDEN,
        'This user account has been deleted!',
      );
    }

    if (user.status === 'blocked') {
      throw new AppError(
        httpStatus.FORBIDDEN,
        'Your account has been blocked. Please contact support.',
      );
    }

    const updates: Record<string, unknown> = {
      isEmailVerified: true,
    };
    if (!user.googleId) updates.googleId = googleProfile.googleId;
    if (!user.avatar && googleProfile.avatar) {
      updates.avatar = googleProfile.avatar;
    }

    user = await User.findByIdAndUpdate(user._id, updates, { new: true });
  }

  if (!user) {
    throw new AppError(
      httpStatus.INTERNAL_SERVER_ERROR,
      'Google authentication failed!',
    );
  }

  const { accessToken, refreshToken } = buildAuthTokens(user);

  return {
    accessToken,
    refreshToken,
    user,
  };
};

const changePassword = async (
  userData: JwtPayload,
  payload: TChangePassword,
) => {
  const user = await User.findById(userData.userId).select('+password');

  if (!user || user.isDeleted) {
    throw new AppError(httpStatus.NOT_FOUND, 'User not found!');
  }

  if (user.status === 'blocked') {
    throw new AppError(httpStatus.FORBIDDEN, 'This user account is blocked!');
  }

  if (user.password) {
    const isMatched = await User.isPasswordMatched(
      payload.oldPassword,
      user.password,
    );
    if (!isMatched) {
      throw new AppError(
        httpStatus.FORBIDDEN,
        'Current password does not match!',
      );
    }
  }

  const newHashedPassword = await bcrypt.hash(
    payload.newPassword,
    Number(config.bcrypt_salt_rounds),
  );

  await User.findByIdAndUpdate(user._id, {
    password: newHashedPassword,
    passwordChangedAt: new Date(),
  });

  return null;
};

const refreshToken = async (token: string) => {
  let decoded: JwtPayload;
  try {
    decoded = jwt.verify(
      token,
      config.jwt_refresh_secret as string,
    ) as JwtPayload;
  } catch {
    throw new AppError(
      httpStatus.UNAUTHORIZED,
      'Invalid or expired refresh token!',
    );
  }

  const { userId, iat } = decoded;
  const user = await User.findById(userId);

  if (!user || user.isDeleted) {
    throw new AppError(httpStatus.NOT_FOUND, 'User not found!');
  }

  if (user.status === 'blocked') {
    throw new AppError(httpStatus.FORBIDDEN, 'This user account is blocked!');
  }

  if (
    user.passwordChangedAt &&
    User.isJWTIssuedBeforePasswordChanged(
      user.passwordChangedAt,
      iat as number,
    )
  ) {
    throw new AppError(
      httpStatus.UNAUTHORIZED,
      'Password changed recently. Please sign in again!',
    );
  }

  const jwtPayload: TJwtPayload = {
    userId: String(user._id),
    email: user.email,
    role: user.role,
  };

  const accessToken = createToken(
    jwtPayload,
    config.jwt_access_secret as string,
    config.jwt_access_expires_in as string,
  );

  return {
    accessToken,
    user,
  };
};

const dispatchPasswordResetOtp = async (
  email: string,
  enforceCooldown: boolean,
) => {
  const normalizedEmail = email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail }).select(
    '+resetOtp',
  );

  // Prevent account enumeration: silently succeed when email is unknown or inactive
  if (!user || user.isDeleted || user.status === 'blocked') {
    return null;
  }

  const now = new Date();
  const lastSentAt = user.resetOtp?.lastSentAt;

  if (enforceCooldown && lastSentAt) {
    const elapsedSeconds = Math.floor(
      (now.getTime() - new Date(lastSentAt).getTime()) / 1000,
    );
    if (elapsedSeconds < OTP_RESEND_COOLDOWN_SECONDS) {
      const waitSeconds = OTP_RESEND_COOLDOWN_SECONDS - elapsedSeconds;
      throw new AppError(
        httpStatus.TOO_MANY_REQUESTS,
        `Please wait ${waitSeconds} seconds before requesting another OTP.`,
      );
    }
  }

  const otp = generateOtp();
  const otpHash = hashOtp(otp);
  const expiresAt = new Date(
    now.getTime() + config.otp_expires_in_minutes * 60 * 1000,
  );

  await User.findByIdAndUpdate(user._id, {
    resetOtp: {
      hash: otpHash,
      expiresAt,
      attempts: 0,
      lastSentAt: now,
    },
  });

  await sendOtpEmail(
    user.email,
    user.name,
    otp,
    config.otp_expires_in_minutes,
  );

  return null;
};

const forgotPassword = async (payload: TForgotPassword) => {
  return await dispatchPasswordResetOtp(payload.email, true);
};

const resendOtp = async (payload: TForgotPassword) => {
  return await dispatchPasswordResetOtp(payload.email, true);
};

const validateUserOtpOrThrow = async (email: string, otp: string) => {
  const normalizedEmail = email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail }).select(
    '+resetOtp',
  );

  if (!user || user.isDeleted || user.status === 'blocked') {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'Invalid or expired verification code!',
    );
  }

  const resetOtp = user.resetOtp;
  if (!resetOtp?.hash || !resetOtp?.expiresAt) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'No active verification code found. Please request a new code.',
    );
  }

  if (new Date() > new Date(resetOtp.expiresAt)) {
    await User.findByIdAndUpdate(user._id, {
      'resetOtp.hash': null,
      'resetOtp.expiresAt': null,
      'resetOtp.attempts': 0,
    });
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'Verification code has expired. Please request a new code.',
    );
  }

  if ((resetOtp.attempts || 0) >= OTP_MAX_ATTEMPTS) {
    await User.findByIdAndUpdate(user._id, {
      'resetOtp.hash': null,
      'resetOtp.expiresAt': null,
      'resetOtp.attempts': 0,
    });
    throw new AppError(
      httpStatus.TOO_MANY_REQUESTS,
      'Too many failed attempts. Please request a new verification code.',
    );
  }

  const isValid = verifyOtpHash(otp, resetOtp.hash);
  if (!isValid) {
    const nextAttempts = (resetOtp.attempts || 0) + 1;
    if (nextAttempts >= OTP_MAX_ATTEMPTS) {
      await User.findByIdAndUpdate(user._id, {
        'resetOtp.hash': null,
        'resetOtp.expiresAt': null,
        'resetOtp.attempts': 0,
      });
      throw new AppError(
        httpStatus.TOO_MANY_REQUESTS,
        'Too many failed attempts. Please request a new verification code.',
      );
    }

    await User.findByIdAndUpdate(user._id, {
      'resetOtp.attempts': nextAttempts,
    });

    throw new AppError(
      httpStatus.BAD_REQUEST,
      'Invalid verification code!',
    );
  }

  return user;
};

const verifyOtp = async (payload: TVerifyOtp) => {
  const user = await validateUserOtpOrThrow(payload.email, payload.otp);
  return {
    verified: true,
    email: user.email,
  };
};

const resetPassword = async (payload: TResetPassword) => {
  const user = await validateUserOtpOrThrow(payload.email, payload.otp);

  const newHashedPassword = await bcrypt.hash(
    payload.newPassword,
    Number(config.bcrypt_salt_rounds),
  );

  await User.findByIdAndUpdate(user._id, {
    password: newHashedPassword,
    isEmailVerified: true,
    passwordChangedAt: new Date(),
    resetOtp: {
      hash: null,
      expiresAt: null,
      attempts: 0,
      lastSentAt: null,
    },
  });

  return null;
};

export const AuthServices = {
  registerUser,
  registerVendor,
  loginUser,
  googleLogin,
  changePassword,
  refreshToken,
  forgotPassword,
  resendOtp,
  verifyOtp,
  resetPassword,
};
