"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BrandRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = __importDefault(require("../../middlwares/auth"));
const validateRequest_1 = __importDefault(require("../../middlwares/validateRequest"));
const user_constant_1 = require("../user/user.constant");
const brand_controller_1 = require("./brand.controller");
const brand_validation_1 = require("./brand.validation");
const router = express_1.default.Router();
router.get('/', brand_controller_1.BrandControllers.getAllBrands);
router.post('/', (0, auth_1.default)(user_constant_1.USER_ROLE.admin), (0, validateRequest_1.default)(brand_validation_1.BrandValidation.createBrandValidationSchema), brand_controller_1.BrandControllers.createBrand);
router.patch('/:id', (0, auth_1.default)(user_constant_1.USER_ROLE.admin), (0, validateRequest_1.default)(brand_validation_1.BrandValidation.updateBrandValidationSchema), brand_controller_1.BrandControllers.updateBrand);
router.delete('/:id', (0, auth_1.default)(user_constant_1.USER_ROLE.admin), brand_controller_1.BrandControllers.deleteBrand);
exports.BrandRoutes = router;
