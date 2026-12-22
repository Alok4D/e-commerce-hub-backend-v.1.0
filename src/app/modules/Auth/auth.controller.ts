import { CookieOptions, Response } from 'express';
import httpStatus from 'http-status';
import config from '../../config';
import catchAsync from '../../utlis/catchAsync';
import sendResponse from '../../utlis/sendResponse';
import { AuthServices } from './auth.service';

const REFRESH_COOKIE_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

const getRefreshCookieOptions = (): CookieOptions => ({
  httpOnly: true,
  secure: config.NODE_ENV === 'production',
  sameSite: config.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: REFRESH_COOKIE_MAX_AGE_MS,
  path: '/',
});

const setRefreshCookie = (res: Response, refreshToken: string) => {
  res.cookie('refreshToken', refreshToken, getRefreshCookieOptions());
};

const registerUser = catchAsync(async (req, res) => {
  const result = await AuthServices.registerUser(req.body);
  setRefreshCookie(res, result.refreshToken);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: 'Account registered successfully!',
    data: {
      accessToken: result.accessToken,
      user: result.user,
    },
  });
});

const registerVendor = catchAsync(async (req, res) => {
  const result = await AuthServices.registerVendor(req.body);
  setRefreshCookie(res, result.refreshToken);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: 'Vendor store application submitted successfully!',
    data: {
      accessToken: result.accessToken,
      user: result.user,
    },
  });
});

const loginUser = catchAsync(async (req, res) => {
  const result = await AuthServices.loginUser(req.body);
  setRefreshCookie(res, result.refreshToken);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Logged in successfully!',
    data: {
      accessToken: result.accessToken,
      user: result.user,
    },
  });
});

const googleLogin = catchAsync(async (req, res) => {
  const result = await AuthServices.googleLogin(req.body);
  setRefreshCookie(res, result.refreshToken);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Logged in with Google successfully!',
    data: {
      accessToken: result.accessToken,
      user: result.user,
    },
  });
});

const logoutUser = catchAsync(async (_req, res) => {
  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure: config.NODE_ENV === 'production',
    sameSite: config.NODE_ENV === 'production' ? 'none' : 'lax',
    path: '/',
  });

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Logged out successfully!',
    data: null,
  });
});

const changePassword = catchAsync(async (req, res) => {
  const result = await AuthServices.changePassword(req.user, req.body);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Password updated successfully!',
    data: result,
  });
});

const refreshToken = catchAsync(async (req, res) => {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;
  const result = await AuthServices.refreshToken(token);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Access token refreshed successfully!',
    data: result,
  });
});

const forgotPassword = catchAsync(async (req, res) => {
  const result = await AuthServices.forgotPassword(req.body);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message:
      'If an account exists with this email, a 6-digit verification code has been sent.',
    data: result,
  });
});

const resendOtp = catchAsync(async (req, res) => {
  const result = await AuthServices.resendOtp(req.body);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message:
      'If an account exists with this email, a new verification code has been sent.',
    data: result,
  });
});

const verifyOtp = catchAsync(async (req, res) => {
  const result = await AuthServices.verifyOtp(req.body);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'OTP verified successfully!',
    data: result,
  });
});

const resetPassword = catchAsync(async (req, res) => {
  const result = await AuthServices.resetPassword(req.body);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Password has been reset successfully! Please sign in.',
    data: result,
  });
});

export const AuthControllers = {
  registerUser,
  registerVendor,
  loginUser,
  googleLogin,
  logoutUser,
  changePassword,
  refreshToken,
  forgotPassword,
  resendOtp,
  verifyOtp,
  resetPassword,
};
