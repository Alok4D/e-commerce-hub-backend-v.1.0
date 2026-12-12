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
const FIREBASE_CERTS_URL = 'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
let cachedFirebaseCerts = {};
let firebaseCertsExpiresAt = 0;
const getFirebasePublicCerts = () => __awaiter(void 0, void 0, void 0, function* () {
    if (Date.now() < firebaseCertsExpiresAt && Object.keys(cachedFirebaseCerts).length > 0) {
        return cachedFirebaseCerts;
    }
    const response = yield fetch(FIREBASE_CERTS_URL);
    if (!response.ok) {
        throw new AppError_1.default(http_status_1.default.BAD_GATEWAY, 'Failed to fetch Firebase public verification certificates.');
    }
    const certs = (yield response.json());
    const cacheControl = response.headers.get('cache-control') || '';
    const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
    const maxAgeSeconds = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;
    cachedFirebaseCerts = certs;
    firebaseCertsExpiresAt = Date.now() + maxAgeSeconds * 1000;
    return certs;
});
const verifyFirebaseIdToken = (idToken, projectId) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const decodedComplete = jsonwebtoken_1.default.decode(idToken, { complete: true });
    const kid = (_a = decodedComplete === null || decodedComplete === void 0 ? void 0 : decodedComplete.header) === null || _a === void 0 ? void 0 : _a.kid;
    if (!kid || ((_b = decodedComplete === null || decodedComplete === void 0 ? void 0 : decodedComplete.header) === null || _b === void 0 ? void 0 : _b.alg) !== 'RS256') {
        throw new AppError_1.default(http_status_1.default.UNAUTHORIZED, 'Invalid Firebase authentication token header!');
    }
    let certs = yield getFirebasePublicCerts();
    let publicCert = certs[kid];
    // Refresh certs once if key rotated recently
    if (!publicCert) {
        firebaseCertsExpiresAt = 0;
        certs = yield getFirebasePublicCerts();
        publicCert = certs[kid];
    }
    if (!publicCert) {
        throw new AppError_1.default(http_status_1.default.UNAUTHORIZED, 'Unrecognized Firebase token signing key!');
    }
    const verified = jsonwebtoken_1.default.verify(idToken, publicCert, {
        algorithms: ['RS256'],
        issuer: `https://securetoken.google.com/${projectId}`,
        audience: projectId,
    });
    if (!verified.sub || !verified.email) {
        throw new AppError_1.default(http_status_1.default.UNAUTHORIZED, 'Firebase account email is missing from token!');
    }
    return {
        googleId: verified.user_id || verified.sub,
        email: verified.email.toLowerCase().trim(),
        name: verified.name || verified.email.split('@')[0],
        avatar: verified.picture || '',
        emailVerified: Boolean(verified.email_verified),
    };
});
const verifyGoogleIdToken = (idToken) => __awaiter(void 0, void 0, void 0, function* () {
    const unverifiedPayload = jsonwebtoken_1.default.decode(idToken);
    const issuer = (unverifiedPayload === null || unverifiedPayload === void 0 ? void 0 : unverifiedPayload.iss) || '';
    // Support Firebase Auth Google Sign-In tokens (securetoken.google.com/<projectId>)
    if (issuer.startsWith('https://securetoken.google.com/') &&
        config_1.default.firebase_project_id) {
        try {
            return yield verifyFirebaseIdToken(idToken, config_1.default.firebase_project_id);
        }
        catch (err) {
            if (err instanceof AppError_1.default)
                throw err;
            throw new AppError_1.default(http_status_1.default.UNAUTHORIZED, 'Failed to verify Firebase Google Sign-In token!');
        }
    }
    // Fallback: direct Google Identity Services (accounts.google.com) ID token
    if (!config_1.default.google_client_id) {
        throw new AppError_1.default(http_status_1.default.SERVICE_UNAVAILABLE, 'Google authentication is not configured for this token issuer.');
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
