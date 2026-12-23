"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StorefrontRoutes = void 0;
const express_1 = __importDefault(require("express"));
const zod_1 = require("zod");
const auth_1 = __importDefault(require("../../middlwares/auth"));
const validateRequest_1 = __importDefault(require("../../middlwares/validateRequest"));
const user_constant_1 = require("../user/user.constant");
const storefront_controller_1 = require("./storefront.controller");
const router = express_1.default.Router();
const settingsSchema = zod_1.z.object({
    body: zod_1.z
        .object({
        heroVariant: zod_1.z.enum(['home10', 'home6', 'home2', 'both']).optional(),
        productCardVariant: zod_1.z.enum(['digic', 'elehaus']).optional(),
    })
        .refine((d) => Boolean(d.heroVariant || d.productCardVariant), {
        message: 'Provide heroVariant or productCardVariant to update.',
    }),
});
router.get('/home', storefront_controller_1.StorefrontControllers.getHomeStorefrontData);
router.get('/admin', (0, auth_1.default)(user_constant_1.USER_ROLE.admin), storefront_controller_1.StorefrontControllers.getAdminStorefrontData);
router.patch('/settings', (0, auth_1.default)(user_constant_1.USER_ROLE.admin), (0, validateRequest_1.default)(settingsSchema), storefront_controller_1.StorefrontControllers.updateSettings);
router.post('/banners', (0, auth_1.default)(user_constant_1.USER_ROLE.admin), storefront_controller_1.StorefrontControllers.createBanner);
router.patch('/banners/:id', (0, auth_1.default)(user_constant_1.USER_ROLE.admin), storefront_controller_1.StorefrontControllers.updateBanner);
router.delete('/banners/:id', (0, auth_1.default)(user_constant_1.USER_ROLE.admin), storefront_controller_1.StorefrontControllers.deleteBanner);
exports.StorefrontRoutes = router;
