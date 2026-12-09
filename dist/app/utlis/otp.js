"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyOtpHash = exports.hashOtp = exports.generateOtp = exports.OTP_RESEND_COOLDOWN_SECONDS = exports.OTP_MAX_ATTEMPTS = void 0;
const crypto_1 = __importDefault(require("crypto"));
const config_1 = __importDefault(require("../config"));
exports.OTP_MAX_ATTEMPTS = 5;
exports.OTP_RESEND_COOLDOWN_SECONDS = 60;
const generateOtp = () => {
    return String(crypto_1.default.randomInt(100000, 1000000));
};
exports.generateOtp = generateOtp;
const hashOtp = (otp) => {
    const secret = config_1.default.jwt_access_secret || 'electro_otp_fallback_secret';
    return crypto_1.default.createHmac('sha256', secret).update(otp).digest('hex');
};
exports.hashOtp = hashOtp;
const verifyOtpHash = (otp, storedHash) => {
    const computed = (0, exports.hashOtp)(otp);
    const a = Buffer.from(computed, 'hex');
    const b = Buffer.from(storedHash, 'hex');
    if (a.length !== b.length)
        return false;
    return crypto_1.default.timingSafeEqual(a, b);
};
exports.verifyOtpHash = verifyOtpHash;
