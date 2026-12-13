"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Blog = void 0;
const mongoose_1 = require("mongoose");
const blogCommentSchema = new mongoose_1.Schema({
    author: { type: String, required: true },
    date: { type: String, required: true },
    avatar: { type: String, default: '/images/blog/avatar.jpg' },
    content: { type: String, required: true },
    replyTo: { type: String },
}, { _id: true });
const blogSchema = new mongoose_1.Schema({
    slug: { type: String, required: true, unique: true, lowercase: true },
    title: { type: String, required: true },
    date: { type: String, required: true },
    sidebarDate: { type: String, required: true },
    archive: { type: String, default: 'May 2018' },
    author: { type: String, default: 'Admin' },
    categories: { type: [String], default: [] },
    tags: { type: [String], default: [] },
    image: { type: String, required: true },
    thumb: { type: String, required: true },
    inlineImage: { type: String, default: '/images/blog/content-inline.jpg' },
    excerpt: { type: String, required: true },
    contentParagraphs: { type: [String], default: [] },
    quoteText: { type: String, default: '' },
    quoteAuthor: { type: String, default: '' },
    comments: { type: [blogCommentSchema], default: [] },
}, { timestamps: true });
exports.Blog = (0, mongoose_1.model)('Blog', blogSchema);
