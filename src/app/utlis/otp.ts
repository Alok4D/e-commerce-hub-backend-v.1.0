import crypto from 'crypto';
import config from '../config';

export const OTP_MAX_ATTEMPTS = 5;
export const OTP_RESEND_COOLDOWN_SECONDS = 60;

export const generateOtp = (): string => {
  return String(crypto.randomInt(100000, 1000000));
};

export const hashOtp = (otp: string): string => {
  const secret = config.jwt_access_secret || 'electro_otp_fallback_secret';
  return crypto.createHmac('sha256', secret).update(otp).digest('hex');
};

export const verifyOtpHash = (otp: string, storedHash: string): boolean => {
  const computed = hashOtp(otp);
  const a = Buffer.from(computed, 'hex');
  const b = Buffer.from(storedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
};
