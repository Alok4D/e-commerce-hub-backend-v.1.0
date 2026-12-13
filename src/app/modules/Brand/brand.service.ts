import httpStatus from 'http-status';
import AppError from '../../errors/AppError';
import { TBrand } from './brand.interface';
import { Brand } from './brand.model';

const toSlug = (val: string) =>
  val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const getAllBrands = async (query: Record<string, unknown>) => {
  const filter: Record<string, unknown> = { isDeleted: false };
  if (query.isActive === 'true') filter.isActive = true;
  return Brand.find(filter).sort({ createdAt: 1 });
};

const createBrand = async (payload: Partial<TBrand>) => {
  const slug = payload.slug ? toSlug(payload.slug) : toSlug(payload.name || '');
  const exists = await Brand.findOne({ slug, isDeleted: false });
  if (exists) {
    throw new AppError(
      httpStatus.CONFLICT,
      'A brand with this slug already exists!',
    );
  }
  return Brand.create({
    ...payload,
    slug,
  });
};

const updateBrand = async (id: string, payload: Partial<TBrand>) => {
  const existing = await Brand.findOne({ _id: id, isDeleted: false });
  if (!existing) {
    throw new AppError(httpStatus.NOT_FOUND, 'Brand not found!');
  }
  const updateData = { ...payload };
  if (updateData.slug) updateData.slug = toSlug(updateData.slug);
  return Brand.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  });
};

const deleteBrand = async (id: string) => {
  const existing = await Brand.findOne({ _id: id, isDeleted: false });
  if (!existing) {
    throw new AppError(httpStatus.NOT_FOUND, 'Brand not found!');
  }
  return Brand.findByIdAndUpdate(id, { isDeleted: true }, { new: true });
};

export const BrandServices = {
  getAllBrands,
  createBrand,
  updateBrand,
  deleteBrand,
};
