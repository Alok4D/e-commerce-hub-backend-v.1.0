"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthServices = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const http_status_1 = __importDefault(require("http-status"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const config_1 = __importDefault(require("../../config"));
const AppError_1 = __importDefault(require("../../errors/AppError"));
const otp_1 = require("../../utlis/otp");
const sendEmail_1 = require("../../utlis/sendEmail");
const user_constant_1 = require("../user/user.constant");
const user_model_1 = require("../user/user.model");
const vendor_model_1 = require("../Vendor/vendor.model");
const vendor_service_1 = require("../Vendor/vendor.service");
const auth_utlis_1 = require("./auth.utlis");
const buildAuthTokens = (user) => {
    const jwtPayload = {
        userId: String(user._id),
        email: user.email,
        role: user.role,
    };
    const accessToken = (0, auth_utlis_1.createToken)(jwtPayload, config_1.default.jwt_access_secret, config_1.default.jwt_access_expires_in);
    const refreshToken = (0, auth_utlis_1.createToken)(jwtPayload, config_1.default.jwt_refresh_secret, config_1.default.jwt_refresh_expires_in);
    return { accessToken, refreshToken };
};
const registerUser = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const normalizedEmail = payload.email.toLowerCase().trim();
    const displayName = (payload.name || payload.fullName || '').trim();
    const existingUser = yield user_model_1.User.findOne({ email: normalizedEmail });
    if (existingUser) {
        throw new AppError_1.default(http_status_1.default.CONFLICT, 'An account with this email already exists!');
    }
    const createdUser = yield user_model_1.User.create({
        name: displayName,
        email: normalizedEmail,
        password: payload.password,
        role: user_constant_1.USER_ROLE.user,
        authProvider: 'local',
        status: 'active',
        isEmailVerified: false,
    });
    const user = yield user_model_1.User.findById(createdUser._id);
    if (!user) {
        throw new AppError_1.default(http_status_1.default.INTERNAL_SERVER_ERROR, 'Failed to create user account!');
    }
    const { accessToken, refreshToken } = buildAuthTokens(user);
    return {
        accessToken,
        refreshToken,
        user,
    };
});
const registerVendor = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const normalizedEmail = payload.email.toLowerCase().trim();
    const displayName = (payload.name || payload.fullName || '').trim();
    const shopName = payload.shopName.trim();
    const existingUser = yield user_model_1.User.findOne({ email: normalizedEmail });
    if (existingUser) {
        throw new AppError_1.default(http_status_1.default.CONFLICT, 'An account with this email already exists!');
    }
    const shopSlug = yield (0, vendor_service_1.generateUniqueShopSlug)(shopName);
    const createdUser = yield user_model_1.User.create({
        name: displayName,
        email: normalizedEmail,
        password: payload.password,
        phone: payload.businessPhone || '',
        role: user_constant_1.USER_ROLE.vendor,
        authProvider: 'local',
        status: 'active',
        isEmailVerified: false,
    });
    try {
        yield vendor_model_1.VendorProfile.create({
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
    }
    catch (err) {
        yield user_model_1.User.findByIdAndDelete(createdUser._id).catch(() => null);
        throw err;
    }
    const user = yield user_model_1.User.findById(createdUser._id);
    if (!user) {
        throw new AppError_1.default(http_status_1.default.INTERNAL_SERVER_ERROR, 'Failed to create vendor account!');
    }
    const { accessToken, refreshToken } = buildAuthTokens(user);
    return {
        accessToken,
        refreshToken,
        user,
    };
});
const loginUser = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const normalizedEmail = payload.email.toLowerCase().trim();
    const userWithPassword = yield user_model_1.User.isUserExistsByEmail(normalizedEmail);
    if (!userWithPassword || userWithPassword.isDeleted) {
        throw new AppError_1.default(http_status_1.default.UNAUTHORIZED, 'Invalid email or password!');
    }
    if (userWithPassword.status === 'blocked') {
        throw new AppError_1.default(http_status_1.default.FORBIDDEN, 'Your account has been blocked. Please contact support.');
    }
    if (!userWithPassword.password) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, 'This account uses Google Sign-In. Please continue with Google or reset your password.');
    }
    const isMatched = yield user_model_1.User.isPasswordMatched(payload.password, userWithPassword.password);
    if (!isMatched) {
        throw new AppError_1.default(http_status_1.default.UNAUTHORIZED, 'Invalid email or password!');
    }
    const sanitizedUser = yield user_model_1.User.findById(userWithPassword._id);
    if (!sanitizedUser) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'User not found!');
    }
    const { accessToken, refreshToken } = buildAuthTokens(sanitizedUser);
    return {
        accessToken,
        refreshToken,
        user: sanitizedUser,
    };
});
const googleLogin = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const googleProfile = yield (0, auth_utlis_1.verifyGoogleIdToken)(payload.idToken);
    let user = yield user_model_1.User.findOne({ email: googleProfile.email });
    if (!user) {
        user = yield user_model_1.User.create({
            name: googleProfile.name,
            email: googleProfile.email,
            avatar: googleProfile.avatar,
            googleId: googleProfile.googleId,
            role: user_constant_1.USER_ROLE.user,
            authProvider: 'google',
            status: 'active',
            isEmailVerified: true,
        });
    }
    else {
        if (user.isDeleted) {
            throw new AppError_1.default(http_status_1.default.FORBIDDEN, 'This user account has been deleted!');
        }
        if (user.status === 'blocked') {
            throw new AppError_1.default(http_status_1.default.FORBIDDEN, 'Your account has been blocked. Please contact support.');
        }
        const updates = {
            isEmailVerified: true,
        };
        if (!user.googleId)
            updates.googleId = googleProfile.googleId;
        if (!user.avatar && googleProfile.avatar) {
            updates.avatar = googleProfile.avatar;
        }
        user = yield user_model_1.User.findByIdAndUpdate(user._id, updates, { new: true });
    }
    if (!user) {
        throw new AppError_1.default(http_status_1.default.INTERNAL_SERVER_ERROR, 'Google authentication failed!');
    }
    const { accessToken, refreshToken } = buildAuthTokens(user);
    return {
        accessToken,
        refreshToken,
        user,
    };
});
const changePassword = (userData, payload) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield user_model_1.User.findById(userData.userId).select('+password');
    if (!user || user.isDeleted) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'User not found!');
    }
    if (user.status === 'blocked') {
        throw new AppError_1.default(http_status_1.default.FORBIDDEN, 'This user account is blocked!');
    }
    if (user.password) {
        const isMatched = yield user_model_1.User.isPasswordMatched(payload.oldPassword, user.password);
        if (!isMatched) {
            throw new AppError_1.default(http_status_1.default.FORBIDDEN, 'Current password does not match!');
        }
    }
    const newHashedPassword = yield bcrypt_1.default.hash(payload.newPassword, Number(config_1.default.bcrypt_salt_rounds));
    yield user_model_1.User.findByIdAndUpdate(user._id, {
        password: newHashedPassword,
        passwordChangedAt: new Date(),
    });
    return null;
});
const refreshToken = (token) => __awaiter(void 0, void 0, void 0, function* () {
    let decoded;
    try {
        decoded = jsonwebtoken_1.default.verify(token, config_1.default.jwt_refresh_secret);
    }
    catch (_a) {
        throw new AppError_1.default(http_status_1.default.UNAUTHORIZED, 'Invalid or expired refresh token!');
    }
    const { userId, iat } = decoded;
    const user = yield user_model_1.User.findById(userId);
    if (!user || user.isDeleted) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'User not found!');
    }
    if (user.status === 'blocked') {
        throw new AppError_1.default(http_status_1.default.FORBIDDEN, 'This user account is blocked!');
    }
    if (user.passwordChangedAt &&
        user_model_1.User.isJWTIssuedBeforePasswordChanged(user.passwordChangedAt, iat)) {
        throw new AppError_1.default(http_status_1.default.UNAUTHORIZED, 'Password changed recently. Please sign in again!');
    }
    const jwtPayload = {
        userId: String(user._id),
        email: user.email,
        role: user.role,
    };
    const accessToken = (0, auth_utlis_1.createToken)(jwtPayload, config_1.default.jwt_access_secret, config_1.default.jwt_access_expires_in);
    return {
        accessToken,
        user,
    };
});
const dispatchPasswordResetOtp = (email, enforceCooldown) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const normalizedEmail = email.toLowerCase().trim();
    const user = yield user_model_1.User.findOne({ email: normalizedEmail }).select('+resetOtp');
    // Prevent account enumeration: silently succeed when email is unknown or inactive
    if (!user || user.isDeleted || user.status === 'blocked') {
        return null;
    }
    const now = new Date();
    const lastSentAt = (_a = user.resetOtp) === null || _a === void 0 ? void 0 : _a.lastSentAt;
    if (enforceCooldown && lastSentAt) {
        const elapsedSeconds = Math.floor((now.getTime() - new Date(lastSentAt).getTime()) / 1000);
        if (elapsedSeconds < otp_1.OTP_RESEND_COOLDOWN_SECONDS) {
            const waitSeconds = otp_1.OTP_RESEND_COOLDOWN_SECONDS - elapsedSeconds;
            throw new AppError_1.default(http_status_1.default.TOO_MANY_REQUESTS, `Please wait ${waitSeconds} seconds before requesting another OTP.`);
        }
    }
    const otp = (0, otp_1.generateOtp)();
    const otpHash = (0, otp_1.hashOtp)(otp);
    const expiresAt = new Date(now.getTime() + config_1.default.otp_expires_in_minutes * 60 * 1000);
    yield user_model_1.User.findByIdAndUpdate(user._id, {
        resetOtp: {
            hash: otpHash,
            expiresAt,
            attempts: 0,
            lastSentAt: now,
        },
    });
    yield (0, sendEmail_1.sendOtpEmail)(user.email, user.name, otp, config_1.default.otp_expires_in_minutes);
    return null;
});
const forgotPassword = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    return yield dispatchPasswordResetOtp(payload.email, true);
});
const resendOtp = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    return yield dispatchPasswordResetOtp(payload.email, true);
});
const validateUserOtpOrThrow = (email, otp) => __awaiter(void 0, void 0, void 0, function* () {
    const normalizedEmail = email.toLowerCase().trim();
    const user = yield user_model_1.User.findOne({ email: normalizedEmail }).select('+resetOtp');
    if (!user || user.isDeleted || user.status === 'blocked') {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, 'Invalid or expired verification code!');
    }
    const resetOtp = user.resetOtp;
    if (!(resetOtp === null || resetOtp === void 0 ? void 0 : resetOtp.hash) || !(resetOtp === null || resetOtp === void 0 ? void 0 : resetOtp.expiresAt)) {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, 'No active verification code found. Please request a new code.');
    }
    if (new Date() > new Date(resetOtp.expiresAt)) {
        yield user_model_1.User.findByIdAndUpdate(user._id, {
            'resetOtp.hash': null,
            'resetOtp.expiresAt': null,
            'resetOtp.attempts': 0,
        });
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, 'Verification code has expired. Please request a new code.');
    }
    if ((resetOtp.attempts || 0) >= otp_1.OTP_MAX_ATTEMPTS) {
        yield user_model_1.User.findByIdAndUpdate(user._id, {
            'resetOtp.hash': null,
            'resetOtp.expiresAt': null,
            'resetOtp.attempts': 0,
        });
        throw new AppError_1.default(http_status_1.default.TOO_MANY_REQUESTS, 'Too many failed attempts. Please request a new verification code.');
    }
    const isValid = (0, otp_1.verifyOtpHash)(otp, resetOtp.hash);
    if (!isValid) {
        const nextAttempts = (resetOtp.attempts || 0) + 1;
        if (nextAttempts >= otp_1.OTP_MAX_ATTEMPTS) {
            yield user_model_1.User.findByIdAndUpdate(user._id, {
                'resetOtp.hash': null,
                'resetOtp.expiresAt': null,
                'resetOtp.attempts': 0,
            });
            throw new AppError_1.default(http_status_1.default.TOO_MANY_REQUESTS, 'Too many failed attempts. Please request a new verification code.');
        }
        yield user_model_1.User.findByIdAndUpdate(user._id, {
            'resetOtp.attempts': nextAttempts,
        });
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, 'Invalid verification code!');
    }
    return user;
});
const verifyOtp = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield validateUserOtpOrThrow(payload.email, payload.otp);
    return {
        verified: true,
        email: user.email,
    };
});
const resetPassword = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield validateUserOtpOrThrow(payload.email, payload.otp);
    const newHashedPassword = yield bcrypt_1.default.hash(payload.newPassword, Number(config_1.default.bcrypt_salt_rounds));
    yield user_model_1.User.findByIdAndUpdate(user._id, {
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
});
exports.AuthServices = {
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
