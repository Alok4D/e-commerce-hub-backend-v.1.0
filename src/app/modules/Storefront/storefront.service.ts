import httpStatus from 'http-status';
import { Brand } from '../Brand/brand.model';
import { Category } from '../Category/category.model';
import { Product } from '../Product/product.model';
import { StorefrontBanner, TStorefrontBanner } from './storefrontBanner.model';
import AppError from '../../errors/AppError';

const getHomeStorefrontData = async () => {
  const [banners, categories, brands, publishedProducts] = await Promise.all([
    StorefrontBanner.find({ isActive: true }).sort({ sortOrder: 1 }),
    Category.find({ isDeleted: false }).sort({ sortOrder: 1 }),
    Brand.find({ isDeleted: false, isActive: true }).sort({ createdAt: 1 }),
    Product.find({ isDeleted: false, status: 'published' })
      .populate('category', 'name slug')
      .populate('brand', 'name slug logo')
      .sort('-popularity'),
  ]);

  const bySection = (key: string) =>
    publishedProducts.filter((p) => p.homeSections.includes(key as never));

  return {
    banners,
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

export const StorefrontServices = {
  getHomeStorefrontData,
  updateBanner,
};
