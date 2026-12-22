import { TUserRole } from '../user/user.interface';

export type TRegisterUser = {
  name?: string;
  fullName?: string;
  email: string;
  password: string;
};

export type TRegisterVendor = {
  name?: string;
  fullName?: string;
  email: string;
  password: string;
  shopName: string;
  businessPhone?: string;
  businessAddress?: string;
  description?: string;
};

export type TLoginUser = {
  email: string;
  password: string;
};

export type TGoogleLogin = {
  idToken: string;
};

export type TChangePassword = {
  oldPassword: string;
  newPassword: string;
};

export type TForgotPassword = {
  email: string;
};

export type TVerifyOtp = {
  email: string;
  otp: string;
};

export type TResetPassword = {
  email: string;
  otp: string;
  newPassword: string;
};

export type TJwtPayload = {
  userId: string;
  email: string;
  role: TUserRole;
};
