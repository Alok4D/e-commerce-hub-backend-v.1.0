import httpStatus from 'http-status';
import AppError from '../../errors/AppError';
import { TCategory } from './category.interface';
import { Category } from './category.model';

const toSlug = (val: string) =>
  val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const getAllCategories = async (query: Record<string, unknown>) => {
  const filter: Record<string, unknown> = { isDeleted: false };
  if (query.featured === 'true') filter.featured = true;
  if (query.showInHeader === 'true') filter.showInHeader = true;

  return Category.find(filter).sort({ sortOrder: 1, createdAt: 1 });
};

const getCategoryBySlug = async (slug: string) => {
  const cat = await Category.findOne({ slug: slug.toLowerCase(), isDeleted: false });
  if (!cat) {
    throw new AppError(httpStatus.NOT_FOUND, 'Category not found!');
  }
  return cat;
};

const createCategory = async (payload: Partial<TCategory>) => {
  const slug = payload.slug ? toSlug(payload.slug) : toSlug(payload.name || '');
  const exists = await Category.findOne({ slug, isDeleted: false });
  if (exists) {
    throw new AppError(
      httpStatus.CONFLICT,
      'A category with this slug already exists!',
    );
  }
  return Category.create({
    ...payload,
    slug,
  });
};

const updateCategory = async (id: string, payload: Partial<TCategory>) => {
  const existing = await Category.findOne({ _id: id, isDeleted: false });
  if (!existing) {
    throw new AppError(httpStatus.NOT_FOUND, 'Category not found!');
  }
  const updateData = { ...payload };
  if (updateData.slug) {
    updateData.slug = toSlug(updateData.slug);
  }
  return Category.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  });
};

const deleteCategory = async (id: string) => {
  const existing = await Category.findOne({ _id: id, isDeleted: false });
  if (!existing) {
    throw new AppError(httpStatus.NOT_FOUND, 'Category not found!');
  }
  return Category.findByIdAndUpdate(id, { isDeleted: true }, { new: true });
};

export const CategoryServices = {
  getAllCategories,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory,
};
