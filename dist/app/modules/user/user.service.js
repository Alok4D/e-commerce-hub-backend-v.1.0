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
exports.UserServices = void 0;
const http_status_1 = __importDefault(require("http-status"));
const QueryBuilder_1 = __importDefault(require("../../builder/QueryBuilder"));
const AppError_1 = __importDefault(require("../../errors/AppError"));
const user_constant_1 = require("./user.constant");
const user_model_1 = require("./user.model");
const getMe = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield user_model_1.User.findById(userId);
    if (!user || user.isDeleted) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'User not found!');
    }
    return user;
});
const updateMyProfile = (userId, payload) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield user_model_1.User.findById(userId);
    if (!user || user.isDeleted) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'User not found!');
    }
    const allowedUpdates = {};
    if (payload.name !== undefined)
        allowedUpdates.name = payload.name;
    if (payload.phone !== undefined)
        allowedUpdates.phone = payload.phone;
    if (payload.avatar !== undefined)
        allowedUpdates.avatar = payload.avatar;
    const updated = yield user_model_1.User.findByIdAndUpdate(userId, allowedUpdates, {
        new: true,
        runValidators: true,
    });
    return updated;
});
const getAllUsersFromDB = (query) => __awaiter(void 0, void 0, void 0, function* () {
    const baseQuery = user_model_1.User.find({ isDeleted: false });
    const userQuery = new QueryBuilder_1.default(baseQuery, query)
        .search(user_constant_1.UserSearchableFields)
        .filter()
        .sort()
        .paginate()
        .fields();
    const data = yield userQuery.modelQuery;
    const countQuery = new QueryBuilder_1.default(user_model_1.User.find({ isDeleted: false }), query)
        .search(user_constant_1.UserSearchableFields)
        .filter();
    const total = yield user_model_1.User.countDocuments(countQuery.modelQuery.getFilter());
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const totalPages = Math.ceil(total / limit) || 1;
    return {
        meta: {
            page,
            limit,
            total,
            totalPages,
        },
        data,
    };
});
const getSingleUserFromDB = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield user_model_1.User.findById(id);
    if (!user || user.isDeleted) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'User not found!');
    }
    return user;
});
const changeUserStatus = (requesterId, targetUserId, payload) => __awaiter(void 0, void 0, void 0, function* () {
    if (requesterId === targetUserId && payload.status === 'blocked') {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, 'You cannot block your own admin account!');
    }
    const user = yield user_model_1.User.findById(targetUserId);
    if (!user || user.isDeleted) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'User not found!');
    }
    const updated = yield user_model_1.User.findByIdAndUpdate(targetUserId, { status: payload.status }, { new: true, runValidators: true });
    return updated;
});
const changeUserRole = (requesterId, targetUserId, payload) => __awaiter(void 0, void 0, void 0, function* () {
    if (requesterId === targetUserId && payload.role !== 'admin') {
        throw new AppError_1.default(http_status_1.default.BAD_REQUEST, 'You cannot demote your own admin role!');
    }
    const user = yield user_model_1.User.findById(targetUserId);
    if (!user || user.isDeleted) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'User not found!');
    }
    const updated = yield user_model_1.User.findByIdAndUpdate(targetUserId, { role: payload.role }, { new: true, runValidators: true });
    return updated;
});
exports.UserServices = {
    getMe,
    updateMyProfile,
    getAllUsersFromDB,
    getSingleUserFromDB,
    changeUserStatus,
    changeUserRole,
};
