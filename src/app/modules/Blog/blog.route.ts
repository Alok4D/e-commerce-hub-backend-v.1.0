import express from 'express';
import httpStatus from 'http-status';
import { z } from 'zod';
import AppError from '../../errors/AppError';
import auth from '../../middlwares/auth';
import validateRequest from '../../middlwares/validateRequest';
import catchAsync from '../../utlis/catchAsync';
import sendResponse from '../../utlis/sendResponse';
import { USER_ROLE } from '../user/user.constant';
import { Blog } from './blog.model';

const router = express.Router();

const commentSchema = z.object({
  body: z.object({
    author: z.string().trim().min(2).max(80),
    content: z.string().trim().min(3).max(1000),
    replyTo: z.string().optional(),
  }),
});

router.get(
  '/',
  catchAsync(async (req, res) => {
    const filter: Record<string, unknown> = {};
    if (typeof req.query.category === 'string' && req.query.category) {
      filter.categories = req.query.category;
    }
    if (typeof req.query.tag === 'string' && req.query.tag) {
      filter.tags = req.query.tag;
    }
    if (typeof req.query.search === 'string' && req.query.search) {
      filter.title = { $regex: req.query.search, $options: 'i' };
    }
    const posts = await Blog.find(filter).sort('-createdAt');
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Blog posts retrieved successfully!',
      data: posts,
    });
  }),
);

router.get(
  '/:slug',
  catchAsync(async (req, res) => {
    const post = await Blog.findOne({ slug: String(req.params.slug).toLowerCase() });
    if (!post) {
      throw new AppError(httpStatus.NOT_FOUND, 'Blog post not found!');
    }
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Blog post retrieved successfully!',
      data: post,
    });
  }),
);

router.post(
  '/:slug/comments',
  validateRequest(commentSchema),
  catchAsync(async (req, res) => {
    const post = await Blog.findOne({ slug: String(req.params.slug).toLowerCase() });
    if (!post) {
      throw new AppError(httpStatus.NOT_FOUND, 'Blog post not found!');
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
    await post.save();
    sendResponse(res, {
      statusCode: httpStatus.CREATED,
      success: true,
      message: 'Comment added successfully!',
      data: post,
    });
  }),
);

router.post(
  '/',
  auth(USER_ROLE.admin),
  catchAsync(async (req, res) => {
    const post = await Blog.create(req.body);
    sendResponse(res, {
      statusCode: httpStatus.CREATED,
      success: true,
      message: 'Blog post created!',
      data: post,
    });
  }),
);

export const BlogRoutes = router;
