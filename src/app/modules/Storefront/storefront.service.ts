import httpStatus from 'http-status';
import { Brand } from '../Brand/brand.model';
import { Category } from '../Category/category.model';
import { Product } from '../Product/product.model';
import { StorefrontBanner, TStorefrontBanner } from './storefrontBanner.model';
import {
  StorefrontSetting,
  THeroVariant,
  TProductCardVariant,
  TStorefrontFooterSetting,
} from './storefrontSetting.model';
import AppError from '../../errors/AppError';

const DEFAULT_FOOTER: Required<TStorefrontFooterSetting> = {
  newsletterTitle: 'Join our newsletter & 10% Off',
  newsletterSubtitle: 'Sign up for our newsletter to get up-to-date from us',
  appDesc:
    'Elehaus App is now available on App Store & Google Play. Get it now.',
  contactEmail: 'demo@example.com',
  contactAddressLine1: 'Your address goes here.',
  contactAddressLine2: '123, Address.',
  contactPhones: ['+ 0 123 456 789', '+ 0 129 456 789'],
  copyrightBrand: 'Electro',
};

const getOrCreateSettings = async () => {
  let setting = await StorefrontSetting.findOne({ key: 'default' });
  if (!setting) {
    setting = await StorefrontSetting.create({
      key: 'default',
      heroVariant: 'home2',
      productCardVariant: 'elehaus',
      footer: DEFAULT_FOOTER,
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
      Brand.find({ isDeleted: false, isActive: true }).sort({
        sortOrder: 1,
        createdAt: 1,
      }),
      Product.find({ isDeleted: false, status: 'published' })
        .populate('category', 'name slug')
        .populate('brand', 'name slug logo')
        .populate('vendor', 'shopName shopSlug verifiedBadge')
        .sort('-popularity'),
    ]);

  const bySection = (key: string) =>
    publishedProducts
      .filter((p) => p.homeSections.includes(key as never))
      .sort((a, b) => {
        const ordA =
          (a.sectionOrder as Record<string, number> | undefined)?.[key] ?? 9999;
        const ordB =
          (b.sectionOrder as Record<string, number> | undefined)?.[key] ?? 9999;
        if (ordA !== ordB) return ordA - ordB;
        return (b.popularity || 0) - (a.popularity || 0);
      });

  const digicBrands = brands.filter((b) => b.brandGroup !== 'elehaus');
  const elehausBrands = brands.filter(
    (b) => b.brandGroup === 'elehaus' || b.brandGroup === 'both',
  );

  const footer = {
    ...DEFAULT_FOOTER,
    ...(setting.footer
      ? {
          newsletterTitle:
            setting.footer.newsletterTitle || DEFAULT_FOOTER.newsletterTitle,
          newsletterSubtitle:
            setting.footer.newsletterSubtitle ||
            DEFAULT_FOOTER.newsletterSubtitle,
          appDesc: setting.footer.appDesc || DEFAULT_FOOTER.appDesc,
          contactEmail:
            setting.footer.contactEmail || DEFAULT_FOOTER.contactEmail,
          contactAddressLine1:
            setting.footer.contactAddressLine1 ||
            DEFAULT_FOOTER.contactAddressLine1,
          contactAddressLine2:
            setting.footer.contactAddressLine2 ||
            DEFAULT_FOOTER.contactAddressLine2,
          contactPhones:
            setting.footer.contactPhones &&
            setting.footer.contactPhones.length > 0
              ? setting.footer.contactPhones
              : DEFAULT_FOOTER.contactPhones,
          copyrightBrand:
            setting.footer.copyrightBrand || DEFAULT_FOOTER.copyrightBrand,
        }
      : {}),
  };

  return {
    banners,
    elehausPromoBanners: banners.filter((b) => b.slot === 'elehaus-promo-3'),
    elehausDualPromoBanners: banners.filter(
      (b) => b.slot === 'elehaus-promo-2',
    ),
    settings: {
      heroVariant: setting.heroVariant,
      productCardVariant: setting.productCardVariant || 'elehaus',
      footer,
    },
    categories,
    brands: digicBrands,
    elehausBrands,
    sections: {
      deals: bySection('deals'),
      latest: bySection('latest'),
      topRating: bySection('top-rating'),
      bestSelling: bySection('best-selling'),
      laptops: bySection('laptops'),
      mobiles: bySection('mobiles'),
      tvTheater: bySection('tv-theater'),
      hotAccessories: bySection('hot-accessories'),
      elehausDailyDeals: bySection('elehaus-daily-deals'),
      elehausDailyTabs: {
        audioVideo: bySection('elehaus-daily-audio'),
        gaming: bySection('elehaus-daily-gaming'),
        headphone: bySection('elehaus-daily-headphone'),
      },
      elehausBestsellerTabs: {
        audioVideo: bySection('elehaus-bestseller-audio'),
        gaming: bySection('elehaus-bestseller-gaming'),
        headphone: bySection('elehaus-bestseller-headphone'),
      },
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
      footer: setting.footer || DEFAULT_FOOTER,
    },
  };
};

const updateSettings = async (payload: {
  heroVariant?: THeroVariant;
  productCardVariant?: TProductCardVariant;
  footer?: TStorefrontFooterSetting;
}) => {
  const updateFields: Record<string, unknown> = {};
  if (payload.heroVariant) updateFields.heroVariant = payload.heroVariant;
  if (payload.productCardVariant) {
    updateFields.productCardVariant = payload.productCardVariant;
  }
  if (payload.footer) {
    for (const [k, v] of Object.entries(payload.footer)) {
      if (v !== undefined) {
        updateFields[`footer.${k}`] = v;
      }
    }
  }

  const updated = await StorefrontSetting.findOneAndUpdate(
    { key: 'default' },
    { $set: updateFields },
    { upsert: true, new: true, runValidators: true },
  );
  return {
    heroVariant: updated.heroVariant,
    productCardVariant: updated.productCardVariant || 'elehaus',
    footer: updated.footer || DEFAULT_FOOTER,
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
