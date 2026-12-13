import { Schema, model } from 'mongoose';

const blogCommentSchema = new Schema(
  {
    author: { type: String, required: true },
    date: { type: String, required: true },
    avatar: { type: String, default: '/images/blog/avatar.jpg' },
    content: { type: String, required: true },
    replyTo: { type: String },
  },
  { _id: true },
);

const blogSchema = new Schema(
  {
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
  },
  { timestamps: true },
);

export const Blog = model('Blog', blogSchema);
