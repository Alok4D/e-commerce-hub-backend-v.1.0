"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserSearchableFields = exports.AUTH_PROVIDER = exports.USER_STATUS = exports.USER_ROLE = void 0;
exports.USER_ROLE = {
    user: 'user',
    vendor: 'vendor',
    admin: 'admin',
};
exports.USER_STATUS = ['active', 'blocked'];
exports.AUTH_PROVIDER = ['local', 'google'];
exports.UserSearchableFields = ['name', 'email', 'phone'];
