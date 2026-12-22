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
exports.User = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const mongoose_1 = require("mongoose");
const config_1 = __importDefault(require("../../config"));
const user_constant_1 = require("./user.constant");
const resetOtpSchema = new mongoose_1.Schema({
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
}, { _id: false });
const userSchema = new mongoose_1.Schema({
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
        enum: user_constant_1.AUTH_PROVIDER,
        default: 'local',
    },
    googleId: {
        type: String,
    },
    status: {
        type: String,
        enum: user_constant_1.USER_STATUS,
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
}, {
    timestamps: true,
    toJSON: {
        transform(_doc, ret) {
            const sanitized = ret;
            delete sanitized.password;
            delete sanitized.resetOtp;
            delete sanitized.__v;
            return sanitized;
        },
    },
});
// Only hash password when it has been created or modified
userSchema.pre('save', function (next) {
    return __awaiter(this, void 0, void 0, function* () {
        if (!this.isModified('password') || !this.password) {
            return next();
        }
        this.password = yield bcrypt_1.default.hash(this.password, Number(config_1.default.bcrypt_salt_rounds));
        next();
    });
});
userSchema.statics.isUserExistsByEmail = function (email) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield exports.User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    });
};
userSchema.statics.isPasswordMatched = function (plainTextPassword, hashedPassword) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield bcrypt_1.default.compare(plainTextPassword, hashedPassword);
    });
};
userSchema.statics.isJWTIssuedBeforePasswordChanged = function (passwordChangedTimestamp, jwtIssuedTimestamp) {
    const passwordChangedTime = Math.floor(new Date(passwordChangedTimestamp).getTime() / 1000);
    return passwordChangedTime > jwtIssuedTimestamp;
};
exports.User = (0, mongoose_1.model)('User', userSchema);
