"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StorefrontRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = __importDefault(require("../../middlwares/auth"));
const user_constant_1 = require("../user/user.constant");
const storefront_controller_1 = require("./storefront.controller");
const router = express_1.default.Router();
router.get('/home', storefront_controller_1.StorefrontControllers.getHomeStorefrontData);
router.patch('/banners/:id', (0, auth_1.default)(user_constant_1.USER_ROLE.admin), storefront_controller_1.StorefrontControllers.updateBanner);
exports.StorefrontRoutes = router;
