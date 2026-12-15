"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var _a, _b;
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
dotenv_1.default.config({ path: path_1.default.join(process.cwd(), '.env') });
exports.default = {
    NODE_ENV: process.env.NODE_ENV || 'development',
    port: process.env.PORT || '5000',
    database_url: process.env.DATABASE_URL,
    bcrypt_salt_rounds: Number(process.env.BCRYPT_SALT_ROUNDS || 12),
    default_password: process.env.DEFAULT_PASS,
    jwt_access_secret: process.env.JWT_ACCESS_SECRET,
    jwt_refresh_secret: process.env.JWT_REFRESH_SECRET,
    jwt_access_expires_in: process.env.JWT_ACCESS_EXPIRES_IN || '7d',
    jwt_refresh_expires_in: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
    client_url: process.env.CLIENT_URL || 'http://localhost:3000',
    firebase_project_id: process.env.FIREBASE_PROJECT_ID || 'ai-metadata-generator-ce367',
    google_client_id: process.env.GOOGLE_CLIENT_ID || '',
    otp_expires_in_minutes: Number(process.env.OTP_EXPIRES_IN_MINUTES || 10),
    email: {
        host: process.env.EMAIL_HOST || 'smtp.gmail.com',
        port: Number(process.env.EMAIL_PORT || 465),
        user: (process.env.EMAIL_USER || '').trim(),
        pass: (process.env.EMAIL_PASS || '').replace(/\s+/g, ''),
        from: process.env.EMAIL_FROM ||
            `"Electro E-Commerce" <${process.env.EMAIL_USER || 'no-reply@electro.com'}>`,
    },
    super_admin: {
        name: process.env.SUPER_ADMIN_NAME || 'Electro Super Admin',
        email: process.env.SUPER_ADMIN_EMAIL || '',
        password: process.env.SUPER_ADMIN_PASSWORD || '',
    },
    cloudinary: {
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME || '',
        api_key: process.env.CLOUDINARY_API_KEY || '',
        api_secret: process.env.CLOUDINARY_API_SECRET || '',
    },
    gemini: {
        api_key: process.env.GEMINI_API_KEY || '',
        model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
    },
    facebook: {
        app_id: process.env.FB_APP_ID || '',
        app_secret: process.env.FB_APP_SECRET || '',
        page_id: process.env.FB_PAGE_ID || '',
        page_access_token: process.env.FB_PAGE_ACCESS_TOKEN || '',
        graph_version: process.env.FB_GRAPH_VERSION || 'v22.0',
    },
    storefront_url: process.env.STOREFRONT_URL ||
        ((_b = (_a = process.env.CLIENT_URL) === null || _a === void 0 ? void 0 : _a.split(',')[0]) === null || _b === void 0 ? void 0 : _b.trim()) ||
        'https://e-commerce-hub-frontend-v10.vercel.app',
    stripe: {
        secret_key: (process.env.STRIPE_SECRET_KEY || '').trim(),
        webhook_secret: (process.env.STRIPE_WEBHOOK_SECRET || '').trim(),
    },
};
