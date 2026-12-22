"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductRoutes = void 0;
const express_1 = __importDefault(require("express"));
const multer_1 = __importDefault(require("multer"));
const auth_1 = __importDefault(require("../../middlwares/auth"));
const validateRequest_1 = __importDefault(require("../../middlwares/validateRequest"));
const user_constant_1 = require("../user/user.constant");
const product_controller_1 = require("./product.controller");
const product_validation_1 = require("./product.validation");
const router = express_1.default.Router();
const upload = (0, multer_1.default)({
    storage: multer_1.default.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
});
router.get('/', product_controller_1.ProductControllers.getAllProducts);
router.get('/vendor/my', (0, auth_1.default)(user_constant_1.USER_ROLE.vendor), product_controller_1.ProductControllers.getVendorProducts);
router.get('/facebook/status', (0, auth_1.default)(user_constant_1.USER_ROLE.admin), product_controller_1.ProductControllers.getFacebookStatus);
router.post('/ai-fb-caption', (0, auth_1.default)(user_constant_1.USER_ROLE.admin), (0, validateRequest_1.default)(product_validation_1.ProductValidation.generateFbCaptionValidationSchema), product_controller_1.ProductControllers.generateFacebookCaption);
router.post('/image-search', upload.single('image'), product_controller_1.ProductControllers.imageSearch);
router.post('/:id/facebook-post', (0, auth_1.default)(user_constant_1.USER_ROLE.admin), (0, validateRequest_1.default)(product_validation_1.ProductValidation.publishFbPostValidationSchema), product_controller_1.ProductControllers.publishToFacebook);
router.patch('/:id/approval', (0, auth_1.default)(user_constant_1.USER_ROLE.admin), (0, validateRequest_1.default)(product_validation_1.ProductValidation.approvalValidationSchema), product_controller_1.ProductControllers.approveOrRejectProduct);
router.get('/:slug', product_controller_1.ProductControllers.getProductBySlug);
router.post('/', (0, auth_1.default)(user_constant_1.USER_ROLE.vendor, user_constant_1.USER_ROLE.admin), (0, validateRequest_1.default)(product_validation_1.ProductValidation.createProductValidationSchema), product_controller_1.ProductControllers.createProduct);
router.patch('/:id', (0, auth_1.default)(user_constant_1.USER_ROLE.vendor, user_constant_1.USER_ROLE.admin), (0, validateRequest_1.default)(product_validation_1.ProductValidation.updateProductValidationSchema), product_controller_1.ProductControllers.updateProduct);
router.delete('/:id', (0, auth_1.default)(user_constant_1.USER_ROLE.vendor, user_constant_1.USER_ROLE.admin), product_controller_1.ProductControllers.deleteProduct);
exports.ProductRoutes = router;
