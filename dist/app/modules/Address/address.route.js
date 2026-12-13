"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddressRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = __importDefault(require("../../middlwares/auth"));
const validateRequest_1 = __importDefault(require("../../middlwares/validateRequest"));
const user_constant_1 = require("../user/user.constant");
const address_controller_1 = require("./address.controller");
const address_validation_1 = require("./address.validation");
const router = express_1.default.Router();
router.get('/my', (0, auth_1.default)(user_constant_1.USER_ROLE.user, user_constant_1.USER_ROLE.admin), address_controller_1.AddressControllers.getMyAddresses);
router.post('/', (0, auth_1.default)(user_constant_1.USER_ROLE.user, user_constant_1.USER_ROLE.admin), (0, validateRequest_1.default)(address_validation_1.AddressValidation.createAddressValidationSchema), address_controller_1.AddressControllers.createAddress);
router.patch('/:id', (0, auth_1.default)(user_constant_1.USER_ROLE.user, user_constant_1.USER_ROLE.admin), (0, validateRequest_1.default)(address_validation_1.AddressValidation.updateAddressValidationSchema), address_controller_1.AddressControllers.updateAddress);
router.patch('/:id/default', (0, auth_1.default)(user_constant_1.USER_ROLE.user, user_constant_1.USER_ROLE.admin), address_controller_1.AddressControllers.setDefaultAddress);
router.delete('/:id', (0, auth_1.default)(user_constant_1.USER_ROLE.user, user_constant_1.USER_ROLE.admin), address_controller_1.AddressControllers.deleteAddress);
exports.AddressRoutes = router;
