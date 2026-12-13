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
exports.BlogRoutes = void 0;
const express_1 = __importDefault(require("express"));
const http_status_1 = __importDefault(require("http-status"));
const zod_1 = require("zod");
const AppError_1 = __importDefault(require("../../errors/AppError"));
const auth_1 = __importDefault(require("../../middlwares/auth"));
const validateRequest_1 = __importDefault(require("../../middlwares/validateRequest"));
const catchAsync_1 = __importDefault(require("../../utlis/catchAsync"));
const sendResponse_1 = __importDefault(require("../../utlis/sendResponse"));
const user_constant_1 = require("../user/user.constant");
const blog_model_1 = require("./blog.model");
const router = express_1.default.Router();
const commentSchema = zod_1.z.object({
    body: zod_1.z.object({
        author: zod_1.z.string().trim().min(2).max(80),
        content: zod_1.z.string().trim().min(3).max(1000),
        replyTo: zod_1.z.string().optional(),
    }),
});
router.get('/', (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const filter = {};
    if (typeof req.query.category === 'string' && req.query.category) {
        filter.categories = req.query.category;
    }
    if (typeof req.query.tag === 'string' && req.query.tag) {
        filter.tags = req.query.tag;
    }
    if (typeof req.query.search === 'string' && req.query.search) {
        filter.title = { $regex: req.query.search, $options: 'i' };
    }
    const posts = yield blog_model_1.Blog.find(filter).sort('-createdAt');
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Blog posts retrieved successfully!',
        data: posts,
    });
})));
router.get('/:slug', (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const post = yield blog_model_1.Blog.findOne({ slug: req.params.slug.toLowerCase() });
    if (!post) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Blog post not found!');
    }
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Blog post retrieved successfully!',
        data: post,
    });
})));
router.post('/:slug/comments', (0, validateRequest_1.default)(commentSchema), (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const post = yield blog_model_1.Blog.findOne({ slug: req.params.slug.toLowerCase() });
    if (!post) {
        throw new AppError_1.default(http_status_1.default.NOT_FOUND, 'Blog post not found!');
    }
    post.comments.push({
        author: req.body.author,
        content: req.body.content,
        replyTo: req.body.replyTo,
        date: new Date().toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
        }),
        avatar: '/images/blog/avatar.jpg',
    });
    yield post.save();
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: 'Comment added successfully!',
        data: post,
    });
})));
router.post('/', (0, auth_1.default)(user_constant_1.USER_ROLE.admin), (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const post = yield blog_model_1.Blog.create(req.body);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: 'Blog post created!',
        data: post,
    });
})));
exports.BlogRoutes = router;
