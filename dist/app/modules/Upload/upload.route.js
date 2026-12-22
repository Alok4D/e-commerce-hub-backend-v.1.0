"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UploadRoutes = void 0;
const express_1 = __importDefault(require("express"));
const http_status_1 = __importDefault(require("http-status"));
const multer_1 = __importDefault(require("multer"));
const AppError_1 = __importDefault(require("../../errors/AppError"));
const auth_1 = __importDefault(require("../../middlwares/auth"));
const user_constant_1 = require("../user/user.constant");
const upload_controller_1 = require("./upload.controller");
const router = express_1.default.Router();
const upload = (0, multer_1.default)({
    storage: multer_1.default.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB max
    },
    fileFilter: (_req, file, cb) => {
        if (!file.mimetype.startsWith('image/')) {
            cb(new AppError_1.default(http_status_1.default.BAD_REQUEST, 'Only image files (JPG, PNG, WebP) are allowed!'));
            return;
        }
        cb(null, true);
    },
});
router.post('/image', (0, auth_1.default)(user_constant_1.USER_ROLE.user, user_constant_1.USER_ROLE.vendor, user_constant_1.USER_ROLE.admin), upload.single('image'), upload_controller_1.UploadControllers.uploadSingleImage);
router.post('/images', (0, auth_1.default)(user_constant_1.USER_ROLE.vendor, user_constant_1.USER_ROLE.admin), upload.array('images', 8), upload_controller_1.UploadControllers.uploadMultipleImages);
exports.UploadRoutes = router;
