"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.extractOptionalUserId = extractOptionalUserId;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const config_1 = __importDefault(require("../config"));
/**
 * Extracts optional authenticated userId from a Bearer Authorization header.
 * Returns undefined for guests or invalid/expired tokens.
 */
function extractOptionalUserId(authHeader) {
    if (!authHeader)
        return undefined;
    const token = authHeader.startsWith('Bearer ')
        ? authHeader.slice(7).trim()
        : authHeader.trim();
    if (!token)
        return undefined;
    try {
        const decoded = jsonwebtoken_1.default.verify(token, config_1.default.jwt_access_secret);
        return typeof decoded.userId === 'string' ? decoded.userId : undefined;
    }
    catch (_a) {
        return undefined;
    }
}
