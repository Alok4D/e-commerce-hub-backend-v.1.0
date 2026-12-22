import httpStatus from 'http-status';
import { FilterQuery, Types } from 'mongoose';
import config from '../../config';
import AppError from '../../errors/AppError';
import { Brand } from '../Brand/brand.model';
import { Category } from '../Category/category.model';
import { VendorProfile } from '../Vendor/vendor.model';
import { TProduct } from './product.interface';
import { Product } from './product.model';

const toSlug = (val: string) =>
  val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

function computePricingFields(
  regularPrice: number,
  salePrice?: number | null,
  stock = 0,
) {
  const validSale =
    typeof salePrice === 'number' && salePrice > 0 && salePrice < regularPrice
      ? salePrice
      : undefined;
  const effectivePrice = validSale ?? regularPrice;
  const discountBadge = validSale
    ? `-${Math.round(((regularPrice - validSale) / regularPrice) * 100)}%`
    : '';

  return {
    salePrice: validSale,
    effectivePrice,
    discountBadge,
    outOfStock: stock <= 0,
  };
}

const getAllProductsFromDB = async (query: Record<string, unknown>) => {
  const filter: FilterQuery<TProduct> = { isDeleted: false };

  if (
    query.status === 'published' ||
    query.status === 'draft' ||
    query.status === 'pending_approval' ||
    query.status === 'rejected'
  ) {
    filter.status = query.status;
  } else if (query.includeDrafts !== 'true') {
    filter.status = 'published';
  }

  if (typeof query.vendorSlug === 'string' && query.vendorSlug.trim()) {
    filter.vendorSlug = query.vendorSlug.trim().toLowerCase();
  }

  if (typeof query.searchTerm === 'string' && query.searchTerm.trim()) {
    const term = query.searchTerm.trim();
    filter.$or = [
      { title: { $regex: term, $options: 'i' } },
      { sku: { $regex: term, $options: 'i' } },
      { subcategory: { $regex: term, $options: 'i' } },
      { tags: { $elemMatch: { $regex: term, $options: 'i' } } },
    ];
  }

  if (typeof query.category === 'string' && query.category !== 'All') {
    const rawCat = query.category.trim();
    if (Types.ObjectId.isValid(rawCat)) {
      filter.category = rawCat;
    } else {
      const catDoc = await Category.findOne({
        $or: [
          { slug: rawCat.toLowerCase() },
          { name: { $regex: rawCat, $options: 'i' } },
        ],
        isDeleted: false,
      });
      if (catDoc) {
        filter.category = catDoc._id;
      } else {
        return {
          meta: { page: 1, limit: 12, total: 0, totalPages: 1 },
          data: [],
        };
      }
    }
  }

  if (typeof query.brand === 'string' && query.brand !== 'All') {
    const rawBrand = query.brand.trim();
    if (Types.ObjectId.isValid(rawBrand)) {
      filter.brand = rawBrand;
    } else {
      const brandDoc = await Brand.findOne({
        $or: [
          { slug: rawBrand.toLowerCase() },
          { name: { $regex: rawBrand, $options: 'i' } },
        ],
        isDeleted: false,
      });
      if (brandDoc) {
        filter.brand = brandDoc._id;
      } else {
        return {
          meta: { page: 1, limit: 12, total: 0, totalPages: 1 },
          data: [],
        };
      }
    }
  }

  if (query.minPrice || query.maxPrice) {
    filter.effectivePrice = {};
    if (query.minPrice) {
      filter.effectivePrice.$gte = Number(query.minPrice);
    }
    if (query.maxPrice) {
      filter.effectivePrice.$lte = Number(query.maxPrice);
    }
  }

  if (typeof query.warranty === 'string' && query.warranty !== 'All') {
    filter.warranty = query.warranty.trim();
  }

  if (query.moqType === '1') {
    filter.moq = 1;
  } else if (query.moqType === '5+') {
    filter.moq = { $gte: 5 };
  } else if (query.moqType === '10+') {
    filter.moq = { $gte: 10 };
  } else if (query.minMoq) {
    filter.moq = { $gte: Number(query.minMoq) };
  }

  if (typeof query.color === 'string' && query.color.trim()) {
    filter.colors = { $in: [new RegExp(query.color.trim(), 'i')] };
  }

  if (query.minRating) {
    filter.rating = { $gte: Number(query.minRating) };
  }

  if (typeof query.homeSection === 'string' && query.homeSection.trim()) {
    filter.homeSections = query.homeSection.trim();
  }

  let sortExpr = '-createdAt';
  if (query.sort === 'popularity') sortExpr = '-popularity';
  else if (query.sort === 'rating') sortExpr = '-rating';
  else if (query.sort === 'price-asc') sortExpr = 'effectivePrice';
  else if (query.sort === 'price-desc') sortExpr = '-effectivePrice';

  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.max(1, Math.min(100, Number(query.limit) || 12));
  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug image')
      .populate('brand', 'name slug logo')
      .populate('vendor', 'shopName shopSlug verifiedBadge')
      .sort(sortExpr)
      .skip(skip)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  return {
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
    data,
  };
};

const getVendorProductsFromDB = async (
  userId: string,
  query: Record<string, unknown>,
) => {
  const vendor = await VendorProfile.findOne({ user: userId });
  if (!vendor) {
    throw new AppError(httpStatus.NOT_FOUND, 'Vendor store profile not found.');
  }

  const filter: FilterQuery<TProduct> = {
    isDeleted: false,
    vendor: vendor._id,
  };

  if (
    query.status === 'published' ||
    query.status === 'pending_approval' ||
    query.status === 'rejected' ||
    query.status === 'draft'
  ) {
    filter.status = query.status;
  }

  if (typeof query.searchTerm === 'string' && query.searchTerm.trim()) {
    const term = query.searchTerm.trim();
    filter.$or = [
      { title: { $regex: term, $options: 'i' } },
      { sku: { $regex: term, $options: 'i' } },
    ];
  }

  const data = await Product.find(filter)
    .populate('category', 'name slug image')
    .populate('brand', 'name slug logo')
    .sort('-createdAt');

  return { vendor, data };
};

const getProductBySlug = async (slugOrId: string) => {
  const queryFilter: FilterQuery<TProduct> = Types.ObjectId.isValid(slugOrId)
    ? { _id: slugOrId, isDeleted: false }
    : { slug: slugOrId.toLowerCase(), isDeleted: false };

  const product = await Product.findOne(queryFilter)
    .populate('category', 'name slug image subcategories')
    .populate('brand', 'name slug logo')
    .populate('vendor', 'shopName shopSlug shopLogo verifiedBadge');

  if (!product) {
    throw new AppError(httpStatus.NOT_FOUND, 'Product not found!');
  }

  const relatedFilter: FilterQuery<TProduct> = {
    _id: { $ne: product._id },
    isDeleted: false,
    status: 'published',
  };
  if (product.category?._id) {
    relatedFilter.category = product.category._id;
  }

  const related = await Product.find(relatedFilter)
    .populate('category', 'name slug')
    .populate('brand', 'name slug')
    .limit(4);

  return {
    product,
    related,
  };
};

const createProduct = async (
  payload: Record<string, unknown>,
  actor?: { userId: string; role: string },
) => {
  const title = String(payload.title || '').trim();
  const slug = payload.slug
    ? toSlug(String(payload.slug))
    : `${toSlug(title)}-${Date.now().toString().slice(-4)}`;

  const skuExists = await Product.findOne({ sku: payload.sku, isDeleted: false });
  if (skuExists) {
    throw new AppError(
      httpStatus.CONFLICT,
      'A product with this SKU already exists!',
    );
  }

  let vendorOverrides: Record<string, unknown> = {};
  if (actor?.role === 'vendor') {
    const vendor = await VendorProfile.findOne({ user: actor.userId });
    if (!vendor) {
      throw new AppError(httpStatus.NOT_FOUND, 'Vendor store not found.');
    }
    if (vendor.status !== 'approved') {
      throw new AppError(
        httpStatus.FORBIDDEN,
        'Your store must be approved by Admin before adding products.',
      );
    }
    vendorOverrides = {
      vendor: vendor._id,
      ownerUser: vendor.user,
      sellerName: vendor.shopName,
      vendorSlug: vendor.shopSlug,
      verifiedSeller: vendor.verifiedBadge,
      status: payload.status === 'draft' ? 'draft' : 'pending_approval',
      rejectionReason: '',
    };
  }

  const regularPrice = Number(payload.regularPrice);
  const salePrice = payload.salePrice ? Number(payload.salePrice) : undefined;
  const stock = Number(payload.stock ?? 0);
  const computed = computePricingFields(regularPrice, salePrice, stock);

  const frontImage = String(payload.frontImage);
  const backImage = String(payload.backImage || frontImage);
  const images =
    Array.isArray(payload.images) && payload.images.length > 0
      ? payload.images
      : [frontImage, backImage];

  const created = await Product.create({
    ...payload,
    ...vendorOverrides,
    slug,
    backImage,
    images,
    ...computed,
  });

  return created.populate([
    { path: 'category', select: 'name slug' },
    { path: 'brand', select: 'name slug' },
    { path: 'vendor', select: 'shopName shopSlug verifiedBadge' },
  ]);
};

const updateProduct = async (
  id: string,
  payload: Record<string, unknown>,
  actor?: { userId: string; role: string },
) => {
  const existing = await Product.findOne({ _id: id, isDeleted: false });
  if (!existing) {
    throw new AppError(httpStatus.NOT_FOUND, 'Product not found!');
  }

  let vendorOverrides: Record<string, unknown> = {};
  if (actor?.role === 'vendor') {
    if (String(existing.ownerUser) !== actor.userId) {
      throw new AppError(
        httpStatus.FORBIDDEN,
        'You can only edit products from your own store.',
      );
    }
    const vendor = await VendorProfile.findOne({ user: actor.userId });
    if (!vendor || vendor.status !== 'approved') {
      throw new AppError(
        httpStatus.FORBIDDEN,
        'Your vendor store is not active for product edits.',
      );
    }
    vendorOverrides = {
      sellerName: vendor.shopName,
      vendorSlug: vendor.shopSlug,
      verifiedSeller: vendor.verifiedBadge,
      status: payload.status === 'draft' ? 'draft' : 'pending_approval',
      rejectionReason: '',
    };
  }

  const regularPrice =
    payload.regularPrice !== undefined
      ? Number(payload.regularPrice)
      : existing.regularPrice;
  const salePrice =
    payload.salePrice === null
      ? undefined
      : payload.salePrice !== undefined
        ? Number(payload.salePrice)
        : existing.salePrice;
  const stock =
    payload.stock !== undefined ? Number(payload.stock) : existing.stock;

  const computed = computePricingFields(regularPrice, salePrice, stock);
  const updateData: Record<string, unknown> = {
    ...payload,
    ...vendorOverrides,
    ...computed,
  };

  if (updateData.slug) {
    updateData.slug = toSlug(String(updateData.slug));
  }

  return Product.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  })
    .populate('category', 'name slug')
    .populate('brand', 'name slug')
    .populate('vendor', 'shopName shopSlug verifiedBadge');
};

const approveOrRejectProduct = async (
  id: string,
  status: 'published' | 'rejected',
  rejectionReason?: string,
) => {
  const existing = await Product.findOne({ _id: id, isDeleted: false });
  if (!existing) {
    throw new AppError(httpStatus.NOT_FOUND, 'Product not found!');
  }
  return Product.findByIdAndUpdate(
    id,
    {
      $set: {
        status,
        rejectionReason: status === 'rejected' ? rejectionReason || '' : '',
      },
    },
    { new: true, runValidators: true },
  )
    .populate('category', 'name slug')
    .populate('brand', 'name slug')
    .populate('vendor', 'shopName shopSlug verifiedBadge');
};

const deleteProduct = async (
  id: string,
  actor?: { userId: string; role: string },
) => {
  const existing = await Product.findOne({ _id: id, isDeleted: false });
  if (!existing) {
    throw new AppError(httpStatus.NOT_FOUND, 'Product not found!');
  }
  if (actor?.role === 'vendor' && String(existing.ownerUser) !== actor.userId) {
    throw new AppError(
      httpStatus.FORBIDDEN,
      'You can only delete products from your own store.',
    );
  }
  return Product.findByIdAndUpdate(id, { isDeleted: true }, { new: true });
};

async function detectKeywordsWithGemini(file: Express.Multer.File): Promise<string> {
  if (!config.gemini.api_key) return '';

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${config.gemini.model}:generateContent?key=${config.gemini.api_key}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: 'Identify the main electronics/gadget category or product keyword in 1-2 lowercase words (e.g. headphone, smartphone, laptop, charger, speaker, tv, camera, watch). Return only the keyword.',
              },
              {
                inlineData: {
                  mimeType: file.mimetype,
                  data: file.buffer.toString('base64'),
                },
              },
            ],
          },
        ],
      }),
    });
    if (!res.ok) return '';
    const json = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    return (
      json.candidates?.[0]?.content?.parts?.[0]?.text?.trim().toLowerCase() ||
      ''
    );
  } catch {
    return '';
  }
}

const imageSearchProducts = async (
  file?: Express.Multer.File,
  keyword?: string,
) => {
  let detected = (keyword || '').trim().toLowerCase();

  if (!detected && file) {
    detected = await detectKeywordsWithGemini(file);
    if (!detected) {
      const name = file.originalname.toLowerCase();
      if (name.includes('phone') || name.includes('mobile')) {
        detected = 'smartphone';
      } else if (name.includes('head') || name.includes('ear')) {
        detected = 'headphone';
      } else if (name.includes('lap') || name.includes('note')) {
        detected = 'notebook';
      } else if (name.includes('charg') || name.includes('bag')) {
        detected = 'charger';
      } else if (name.includes('tv') || name.includes('roku')) {
        detected = '4k';
      }
    }
  }

  const filter: FilterQuery<TProduct> = {
    isDeleted: false,
    status: 'published',
  };

  if (detected) {
    filter.$or = [
      { title: { $regex: detected, $options: 'i' } },
      { subcategory: { $regex: detected, $options: 'i' } },
      { tags: { $elemMatch: { $regex: detected, $options: 'i' } } },
    ];
  }

  const matches = await Product.find(filter)
    .populate('category', 'name slug')
    .populate('brand', 'name slug')
    .sort('-popularity')
    .limit(8);

  if (matches.length === 0) {
    const fallback = await Product.find({
      isDeleted: false,
      status: 'published',
    })
      .populate('category', 'name slug')
      .populate('brand', 'name slug')
      .sort('-popularity')
      .limit(4);
    return { detectedKeyword: detected || 'electronics', matches: fallback };
  }

  return { detectedKeyword: detected || 'electronics', matches };
};

export const ProductServices = {
  getAllProductsFromDB,
  getVendorProductsFromDB,
  getProductBySlug,
  createProduct,
  updateProduct,
  approveOrRejectProduct,
  deleteProduct,
  imageSearchProducts,
};
