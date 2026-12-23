import httpStatus from 'http-status';
import { Brand } from '../Brand/brand.model';
import { Category } from '../Category/category.model';
import { Product } from '../Product/product.model';
import { StorefrontBanner, TStorefrontBanner } from './storefrontBanner.model';
import {
  StorefrontSetting,
  THeroVariant,
  TProductCardVariant,
} from './storefrontSetting.model';
import AppError from '../../errors/AppError';

const getOrCreateSettings = async () => {
  let setting = await StorefrontSetting.findOne({ key: 'default' });
  if (!setting) {
    setting = await StorefrontSetting.create({
      key: 'default',
      heroVariant: 'home2',
      productCardVariant: 'elehaus',
    });
  }
  return setting;
};

const getHomeStorefrontData = async () => {
  const [banners, setting, categories, brands, publishedProducts] =
    await Promise.all([
      StorefrontBanner.find({ isActive: true }).sort({ sortOrder: 1 }),
      getOrCreateSettings(),
      Category.find({ isDeleted: false }).sort({ sortOrder: 1 }),
      Brand.find({ isDeleted: false, isActive: true }).sort({ createdAt: 1 }),
      Product.find({ isDeleted: false, status: 'published' })
        .populate('category', 'name slug')
        .populate('brand', 'name slug logo')
        .populate('vendor', 'shopName shopSlug verifiedBadge')
        .sort('-popularity'),
    ]);

  const bySection = (key: string) =>
    publishedProducts.filter((p) => p.homeSections.includes(key as never));

  return {
    banners,
    settings: {
      heroVariant: setting.heroVariant,
      productCardVariant: setting.productCardVariant || 'elehaus',
    },
    categories,
    brands,
    sections: {
      deals: bySection('deals'),
      latest: bySection('latest'),
      topRating: bySection('top-rating'),
      bestSelling: bySection('best-selling'),
      laptops: bySection('laptops'),
      mobiles: bySection('mobiles'),
      tvTheater: bySection('tv-theater'),
      hotAccessories: bySection('hot-accessories'),
    },
  };
};

const getAdminStorefrontData = async () => {
  const [banners, setting] = await Promise.all([
    StorefrontBanner.find().sort({ slot: 1, sortOrder: 1, createdAt: 1 }),
    getOrCreateSettings(),
  ]);

  return {
    banners,
    settings: {
      heroVariant: setting.heroVariant,
      productCardVariant: setting.productCardVariant || 'elehaus',
    },
  };
};

const updateSettings = async (payload: {
  heroVariant?: THeroVariant;
  productCardVariant?: TProductCardVariant;
}) => {
  const updateFields: Record<string, string> = {};
  if (payload.heroVariant) updateFields.heroVariant = payload.heroVariant;
  if (payload.productCardVariant) {
    updateFields.productCardVariant = payload.productCardVariant;
  }

  const updated = await StorefrontSetting.findOneAndUpdate(
    { key: 'default' },
    { $set: updateFields },
    { upsert: true, new: true, runValidators: true },
  );
  return {
    heroVariant: updated.heroVariant,
    productCardVariant: updated.productCardVariant || 'elehaus',
  };
};

const createBanner = async (payload: Partial<TStorefrontBanner>) => {
  const key =
    payload.key?.trim() ||
    `${payload.slot || 'hero'}-${Date.now().toString(36)}`;
  return StorefrontBanner.create({
    ...payload,
    key,
  });
};

const updateBanner = async (id: string, payload: Partial<TStorefrontBanner>) => {
  const existing = await StorefrontBanner.findById(id);
  if (!existing) {
    throw new AppError(httpStatus.NOT_FOUND, 'Storefront banner not found!');
  }
  return StorefrontBanner.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });
};

const deleteBanner = async (id: string) => {
  const existing = await StorefrontBanner.findByIdAndDelete(id);
  if (!existing) {
    throw new AppError(httpStatus.NOT_FOUND, 'Storefront banner not found!');
  }
  return null;
};

export const StorefrontServices = {
  getHomeStorefrontData,
  getAdminStorefrontData,
  updateSettings,
  createBanner,
  updateBanner,
  deleteBanner,
};
