"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CartRoutes = void 0;
const express_1 = __importDefault(require("express"));
const zod_1 = require("zod");
const auth_1 = __importDefault(require("../../middlwares/auth"));
const validateRequest_1 = __importDefault(require("../../middlwares/validateRequest"));
const user_constant_1 = require("../user/user.constant");
const cart_controller_1 = require("./cart.controller");
const router = express_1.default.Router();
const upsertCartItemSchema = zod_1.z.object({
    body: zod_1.z.object({
        productId: zod_1.z.string().trim().min(1),
        quantity: zod_1.z.number().int().min(1).optional(),
        selectedColor: zod_1.z.string().optional(),
        selectedStorage: zod_1.z.string().optional(),
    }),
});
router.get('/', (0, auth_1.default)(user_constant_1.USER_ROLE.user, user_constant_1.USER_ROLE.admin), cart_controller_1.CartControllers.getMyCart);
router.post('/items', (0, auth_1.default)(user_constant_1.USER_ROLE.user, user_constant_1.USER_ROLE.admin), (0, validateRequest_1.default)(upsertCartItemSchema), cart_controller_1.CartControllers.upsertItem);
router.delete('/items/:productId', (0, auth_1.default)(user_constant_1.USER_ROLE.user, user_constant_1.USER_ROLE.admin), cart_controller_1.CartControllers.removeItem);
router.delete('/', (0, auth_1.default)(user_constant_1.USER_ROLE.user, user_constant_1.USER_ROLE.admin), cart_controller_1.CartControllers.clearCart);
exports.CartRoutes = router;
