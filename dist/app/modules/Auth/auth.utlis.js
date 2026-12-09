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
exports.verifyGoogleIdToken = exports.createToken = void 0;
const google_auth_library_1 = require("google-auth-library");
const http_status_1 = __importDefault(require("http-status"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const config_1 = __importDefault(require("../../config"));
const AppError_1 = __importDefault(require("../../errors/AppError"));
const createToken = (jwtPayload, secret, expiresIn) => {
    return jsonwebtoken_1.default.sign(jwtPayload, secret, {
        expiresIn,
    });
};
exports.createToken = createToken;
const verifyGoogleIdToken = (idToken) => __awaiter(void 0, void 0, void 0, function* () {
    if (!config_1.default.google_client_id) {
        throw new AppError_1.default(http_status_1.default.SERVICE_UNAVAILABLE, 'GOOGLE_CLIENT_ID is not configured on the server.');
    }
    const client = new google_auth_library_1.OAuth2Client(config_1.default.google_client_id);
    try {
        const ticket = yield client.verifyIdToken({
            idToken,
            audience: config_1.default.google_client_id,
        });
        const payload = ticket.getPayload();
        if (!payload || !payload.email || !payload.sub) {
            throw new AppError_1.default(http_status_1.default.UNAUTHORIZED, 'Invalid Google ID token payload!');
        }
        return {
            googleId: payload.sub,
            email: payload.email.toLowerCase().trim(),
            name: payload.name || payload.email.split('@')[0],
            avatar: payload.picture || '',
            emailVerified: Boolean(payload.email_verified),
        };
    }
    catch (err) {
        if (err instanceof AppError_1.default)
            throw err;
        throw new AppError_1.default(http_status_1.default.UNAUTHORIZED, 'Failed to verify Google ID token!');
    }
});
exports.verifyGoogleIdToken = verifyGoogleIdToken;
