"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VendorRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = __importDefault(require("../../middlwares/auth"));
const validateRequest_1 = __importDefault(require("../../middlwares/validateRequest"));
const user_constant_1 = require("../user/user.constant");
const vendor_controller_1 = require("./vendor.controller");
const vendor_validation_1 = require("./vendor.validation");
const router = express_1.default.Router();
// Public storefront route
router.get('/store/:slug', vendor_controller_1.VendorControllers.getPublicStore);
// Vendor self-service routes
router.get('/my/profile', (0, auth_1.default)(user_constant_1.USER_ROLE.vendor), vendor_controller_1.VendorControllers.getMyProfile);
router.patch('/my/profile', (0, auth_1.default)(user_constant_1.USER_ROLE.vendor), (0, validateRequest_1.default)(vendor_validation_1.VendorValidation.updateMyVendorProfileSchema), vendor_controller_1.VendorControllers.updateMyProfile);
router.get('/my/analytics', (0, auth_1.default)(user_constant_1.USER_ROLE.vendor), vendor_controller_1.VendorControllers.getMyAnalytics);
router.get('/my/payouts', (0, auth_1.default)(user_constant_1.USER_ROLE.vendor), vendor_controller_1.VendorControllers.getMyPayouts);
router.post('/my/payouts/request', (0, auth_1.default)(user_constant_1.USER_ROLE.vendor), (0, validateRequest_1.default)(vendor_validation_1.VendorValidation.requestPayoutSchema), vendor_controller_1.VendorControllers.requestPayout);
// Admin routes
router.get('/payouts', (0, auth_1.default)(user_constant_1.USER_ROLE.admin), vendor_controller_1.VendorControllers.getAllPayoutsAdmin);
router.patch('/payouts/:id', (0, auth_1.default)(user_constant_1.USER_ROLE.admin), (0, validateRequest_1.default)(vendor_validation_1.VendorValidation.adminProcessPayoutSchema), vendor_controller_1.VendorControllers.adminProcessPayout);
router.get('/', (0, auth_1.default)(user_constant_1.USER_ROLE.admin), vendor_controller_1.VendorControllers.getAllVendorsAdmin);
router.patch('/:id/status', (0, auth_1.default)(user_constant_1.USER_ROLE.admin), (0, validateRequest_1.default)(vendor_validation_1.VendorValidation.adminUpdateVendorStatusSchema), vendor_controller_1.VendorControllers.adminUpdateVendor);
exports.VendorRoutes = router;
