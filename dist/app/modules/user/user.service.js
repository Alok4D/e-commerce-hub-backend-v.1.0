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
const order_model_1 = require("../Order/order.model");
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
    if (payload.gender !== undefined)
        allowedUpdates.gender = payload.gender;
    if (payload.dateOfBirth !== undefined) {
        allowedUpdates.dateOfBirth = payload.dateOfBirth;
    }
    const updated = yield user_model_1.User.findByIdAndUpdate(userId, allowedUpdates, {
        new: true,
        runValidators: true,
    });
    return updated;
});
const logoutAllDevices = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield user_model_1.User.findById(userId);
    if (!user || user.isDeleted) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'User not found!');
    }
    yield user_model_1.User.findByIdAndUpdate(userId, {
        tokensInvalidBefore: new Date(),
    });
    return null;
});
const deleteMyAccount = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield user_model_1.User.findById(userId);
    if (!user || user.isDeleted) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'User not found!');
    }
    yield user_model_1.User.findByIdAndUpdate(userId, {
        isDeleted: true,
        tokensInvalidBefore: new Date(),
    });
    return null;
});
const getAllUsersFromDB = (query) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const baseQuery = user_model_1.User.find({ isDeleted: false });
    const userQuery = new QueryBuilder_1.default(baseQuery, query)
        .search(user_constant_1.UserSearchableFields)
        .filter()
        .sort()
        .paginate()
        .fields();
    const users = yield userQuery.modelQuery;
    const emails = users.map((u) => u.email.toLowerCase());
    const userIds = users.map((u) => u._id);
    const orders = yield order_model_1.Order.find({
        orderStatus: { $ne: 'Cancelled' },
        $or: [{ user: { $in: userIds } }, { customerEmail: { $in: emails } }],
    }).select('user customerEmail totalAmount');
    const statsMap = new Map();
    for (const ord of orders) {
        const keyByEmail = (_a = ord.customerEmail) === null || _a === void 0 ? void 0 : _a.toLowerCase();
        if (keyByEmail) {
            const prev = statsMap.get(keyByEmail) || { ordersCount: 0, totalSpent: 0 };
            statsMap.set(keyByEmail, {
                ordersCount: prev.ordersCount + 1,
                totalSpent: Math.round((prev.totalSpent + ord.totalAmount) * 100) / 100,
            });
        }
    }
    const data = users.map((u) => {
        const plain = u.toJSON();
        const summary = statsMap.get(u.email.toLowerCase()) || {
            ordersCount: 0,
            totalSpent: 0,
        };
        return Object.assign(Object.assign({}, plain), { ordersCount: summary.ordersCount, totalSpent: summary.totalSpent });
    });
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
    logoutAllDevices,
    deleteMyAccount,
    getAllUsersFromDB,
    getSingleUserFromDB,
    changeUserStatus,
    changeUserRole,
};
