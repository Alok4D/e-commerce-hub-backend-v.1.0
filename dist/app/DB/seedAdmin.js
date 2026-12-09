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
/* eslint-disable no-console */
const config_1 = __importDefault(require("../config"));
const user_constant_1 = require("../modules/user/user.constant");
const user_model_1 = require("../modules/user/user.model");
const seedAdmin = () => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    // Synchronize Mongoose schema indexes (removes stale legacy indexes like id_1, phone_1)
    try {
        yield user_model_1.User.syncIndexes();
    }
    catch (_b) {
        // Collection may not exist yet on a brand-new database
    }
    const adminEmail = (_a = config_1.default.super_admin.email) === null || _a === void 0 ? void 0 : _a.toLowerCase().trim();
    const adminPassword = config_1.default.super_admin.password;
    if (!adminEmail || !adminPassword) {
        return;
    }
    const existingAdmin = yield user_model_1.User.findOne({ email: adminEmail });
    if (!existingAdmin) {
        yield user_model_1.User.create({
            name: config_1.default.super_admin.name || 'Electro Super Admin',
            email: adminEmail,
            password: adminPassword,
            role: user_constant_1.USER_ROLE.admin,
            authProvider: 'local',
            status: 'active',
            isEmailVerified: true,
        });
        console.log(`Super Admin seeded successfully: ${adminEmail}`);
    }
    else if (existingAdmin.role !== user_constant_1.USER_ROLE.admin) {
        yield user_model_1.User.findByIdAndUpdate(existingAdmin._id, {
            role: user_constant_1.USER_ROLE.admin,
            isEmailVerified: true,
        });
    }
});
exports.default = seedAdmin;
