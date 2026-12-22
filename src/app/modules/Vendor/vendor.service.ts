import httpStatus from 'http-status';
import { FilterQuery } from 'mongoose';
import AppError from '../../errors/AppError';
import { Order } from '../Order/order.model';
import { Product } from '../Product/product.model';
import { Review } from '../Review/review.model';
import {
  PayoutRequest,
  TPayoutMethod,
  TVendorProfile,
  TVendorStatus,
  VendorProfile,
} from './vendor.model';

export function slugifyShopName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export async function generateUniqueShopSlug(shopName: string): Promise<string> {
  const base = slugifyShopName(shopName) || `store-${Date.now().toString(36)}`;
  let candidate = base;
  let counter = 1;
  while (await VendorProfile.exists({ shopSlug: candidate })) {
    candidate = `${base}-${counter}`;
    counter += 1;
  }
  return candidate;
}

export function computeAvailableBalance(vendor: {
  totalEarned?: number;
  totalWithdrawn?: number;
  pendingPayout?: number;
}): number {
  const earned = Number(vendor.totalEarned || 0);
  const withdrawn = Number(vendor.totalWithdrawn || 0);
  const pending = Number(vendor.pendingPayout || 0);
  return Math.max(0, Math.round((earned - withdrawn - pending) * 100) / 100);
}

const getMyVendorProfile = async (userId: string) => {
  const vendor = await VendorProfile.findOne({ user: userId }).populate(
    'user',
    'name email phone avatar status',
  );
  if (!vendor) {
    throw new AppError(httpStatus.NOT_FOUND, 'Vendor store profile not found.');
  }
  return {
    ...vendor.toObject(),
    availableBalance: computeAvailableBalance(vendor),
  };
};

const updateMyVendorProfile = async (
  userId: string,
  payload: Partial<TVendorProfile>,
) => {
  const vendor = await VendorProfile.findOne({ user: userId });
  if (!vendor) {
    throw new AppError(httpStatus.NOT_FOUND, 'Vendor store profile not found.');
  }

  const updateFields: Record<string, unknown> = {};
  if (payload.shopName !== undefined) updateFields.shopName = payload.shopName;
  if (payload.shopLogo !== undefined) updateFields.shopLogo = payload.shopLogo;
  if (payload.shopBanner !== undefined) updateFields.shopBanner = payload.shopBanner;
  if (payload.description !== undefined) updateFields.description = payload.description;
  if (payload.businessPhone !== undefined) updateFields.businessPhone = payload.businessPhone;
  if (payload.businessAddress !== undefined) updateFields.businessAddress = payload.businessAddress;
  if (payload.payoutMethod !== undefined) updateFields.payoutMethod = payload.payoutMethod;
  if (payload.payoutAccount !== undefined) updateFields.payoutAccount = payload.payoutAccount;

  const updated = await VendorProfile.findByIdAndUpdate(
    vendor._id,
    { $set: updateFields },
    { new: true, runValidators: true },
  );

  if (payload.shopName && updated) {
    await Product.updateMany(
      { vendor: vendor._id },
      { $set: { sellerName: updated.shopName } },
    );
  }

  return updated
    ? {
        ...updated.toObject(),
        availableBalance: computeAvailableBalance(updated),
      }
    : null;
};

const getMyVendorAnalytics = async (userId: string) => {
  const vendor = await VendorProfile.findOne({ user: userId });
  if (!vendor) {
    throw new AppError(httpStatus.NOT_FOUND, 'Vendor store profile not found.');
  }

  const [products, orders, reviews] = await Promise.all([
    Product.find({ vendor: vendor._id, isDeleted: false }),
    Order.find({ 'items.vendor': vendor._id }).sort('-createdAt'),
    Product.find({ vendor: vendor._id, isDeleted: false })
      .select('_id')
      .then((prods) =>
        Review.find({ product: { $in: prods.map((p) => p._id) } }),
      ),
  ]);

  let grossSales = 0;
  let totalCommission = 0;
  let pendingOrders = 0;
  const recentOrders = [];

  for (const order of orders) {
    const myItems = order.items.filter(
      (it) => String(it.vendor) === String(vendor._id),
    );
    const mySubtotal = myItems.reduce((sum, it) => sum + it.price * it.qty, 0);
    const myCommission = myItems.reduce(
      (sum, it) => sum + Number(it.commissionAmount || 0),
      0,
    );
    const hasPending = myItems.some(
      (it) => it.itemStatus === 'Pending' || it.itemStatus === 'Processing',
    );
    if (order.orderStatus !== 'Cancelled') {
      grossSales += mySubtotal;
      totalCommission += myCommission;
      if (hasPending) pendingOrders += 1;
    }

    if (recentOrders.length < 5) {
      recentOrders.push({
        _id: order._id,
        orderNumber: order.orderNumber,
        customerName: order.customerName,
        totalAmount: Math.round(mySubtotal * 100) / 100,
        orderStatus: order.orderStatus,
        paymentStatus: order.paymentStatus,
        createdAt: order.createdAt,
        itemsCount: myItems.reduce((s, i) => s + i.qty, 0),
      });
    }
  }

  return {
    vendor: {
      ...vendor.toObject(),
      availableBalance: computeAvailableBalance(vendor),
    },
    stats: {
      grossSales: Math.round(grossSales * 100) / 100,
      totalCommission: Math.round(totalCommission * 100) / 100,
      totalEarned: vendor.totalEarned,
      totalWithdrawn: vendor.totalWithdrawn,
      pendingPayout: vendor.pendingPayout,
      availableBalance: computeAvailableBalance(vendor),
      totalOrders: orders.length,
      pendingOrders,
      totalProducts: products.length,
      publishedProducts: products.filter((p) => p.status === 'published').length,
      pendingApprovalProducts: products.filter(
        (p) => p.status === 'pending_approval',
      ).length,
      rejectedProducts: products.filter((p) => p.status === 'rejected').length,
      reviewsCount: reviews.length,
    },
    lowStockProducts: products
      .filter((p) => p.stock <= 8)
      .sort((a, b) => a.stock - b.stock)
      .slice(0, 5),
    recentOrders,
  };
};

const getMyPayouts = async (userId: string) => {
  const vendor = await VendorProfile.findOne({ user: userId });
  if (!vendor) {
    throw new AppError(httpStatus.NOT_FOUND, 'Vendor store profile not found.');
  }
  const payouts = await PayoutRequest.find({ vendor: vendor._id }).sort(
    '-createdAt',
  );
  return {
    wallet: {
      totalEarned: vendor.totalEarned,
      totalWithdrawn: vendor.totalWithdrawn,
      pendingPayout: vendor.pendingPayout,
      availableBalance: computeAvailableBalance(vendor),
      commissionRate: vendor.commissionRate,
      payoutMethod: vendor.payoutMethod,
      payoutAccount: vendor.payoutAccount,
    },
    payouts,
  };
};

const requestPayout = async (
  userId: string,
  payload: {
    amount: number;
    payoutMethod?: TPayoutMethod;
    payoutAccount?: string;
  },
) => {
  const vendor = await VendorProfile.findOne({ user: userId });
  if (!vendor) {
    throw new AppError(httpStatus.NOT_FOUND, 'Vendor store profile not found.');
  }
  if (vendor.status !== 'approved') {
    throw new AppError(
      httpStatus.FORBIDDEN,
      'Your vendor store must be approved before requesting payouts.',
    );
  }

  const available = computeAvailableBalance(vendor);
  if (payload.amount > available) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      `Insufficient available balance ($${available.toFixed(2)}).`,
    );
  }

  const method = payload.payoutMethod || vendor.payoutMethod || 'bKash';
  const account = (payload.payoutAccount || vendor.payoutAccount || '').trim();
  if (!account) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'Please enter a valid payout account number/details.',
    );
  }

  await VendorProfile.findByIdAndUpdate(vendor._id, {
    $inc: { pendingPayout: payload.amount },
    $set: { payoutMethod: method, payoutAccount: account },
  });

  return PayoutRequest.create({
    vendor: vendor._id,
    user: vendor.user,
    amount: payload.amount,
    payoutMethod: method,
    payoutAccount: account,
    status: 'pending',
  });
};

const getPublicStoreBySlug = async (slug: string, query: Record<string, unknown>) => {
  const vendor = await VendorProfile.findOne({
    shopSlug: slug.toLowerCase().trim(),
    status: 'approved',
  });
  if (!vendor) {
    throw new AppError(
      httpStatus.NOT_FOUND,
      'Store not found or not currently active.',
    );
  }

  const prodFilter: FilterQuery<Record<string, unknown>> = {
    vendor: vendor._id,
    status: 'published',
    isDeleted: false,
  };
  if (typeof query.searchTerm === 'string' && query.searchTerm.trim()) {
    prodFilter.title = { $regex: query.searchTerm.trim(), $options: 'i' };
  }

  const products = await Product.find(prodFilter)
    .populate('category', 'name slug')
    .populate('brand', 'name slug logo')
    .sort('-createdAt');

  const avgRating =
    products.length > 0
      ? Math.round(
          (products.reduce((s, p) => s + Number(p.rating || 5), 0) /
            products.length) *
            10,
        ) / 10
      : 5;

  return {
    store: {
      _id: vendor._id,
      shopName: vendor.shopName,
      shopSlug: vendor.shopSlug,
      shopLogo: vendor.shopLogo,
      shopBanner: vendor.shopBanner,
      description: vendor.description,
      businessPhone: vendor.businessPhone,
      businessAddress: vendor.businessAddress,
      verifiedBadge: vendor.verifiedBadge,
      createdAt: vendor.createdAt,
      totalProducts: products.length,
      avgRating,
    },
    products,
  };
};

// Admin methods
const getAllVendorsAdmin = async (statusFilter?: string) => {
  const filter: Record<string, unknown> = {};
  if (statusFilter && statusFilter !== 'All') {
    filter.status = statusFilter;
  }
  const vendors = await VendorProfile.find(filter)
    .populate('user', 'name email phone avatar status createdAt')
    .sort('-createdAt');

  const productCounts = await Product.aggregate([
    { $match: { isDeleted: false, vendor: { $ne: null } } },
    { $group: { _id: '$vendor', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(
    productCounts.map((c) => [String(c._id), Number(c.count)]),
  );

  return vendors.map((v) => ({
    ...v.toObject(),
    productsCount: countMap.get(String(v._id)) || 0,
    availableBalance: computeAvailableBalance(v),
  }));
};

const adminUpdateVendor = async (
  vendorId: string,
  payload: {
    status?: TVendorStatus;
    rejectionReason?: string;
    verifiedBadge?: boolean;
    commissionRate?: number;
  },
) => {
  const vendor = await VendorProfile.findById(vendorId);
  if (!vendor) {
    throw new AppError(httpStatus.NOT_FOUND, 'Vendor store not found!');
  }

  const updateFields: Record<string, unknown> = {};
  if (payload.status !== undefined) updateFields.status = payload.status;
  if (payload.rejectionReason !== undefined) {
    updateFields.rejectionReason = payload.rejectionReason;
  }
  if (payload.verifiedBadge !== undefined) {
    updateFields.verifiedBadge = payload.verifiedBadge;
  }
  if (payload.commissionRate !== undefined) {
    updateFields.commissionRate = payload.commissionRate;
  }

  const updated = await VendorProfile.findByIdAndUpdate(
    vendorId,
    { $set: updateFields },
    { new: true, runValidators: true },
  ).populate('user', 'name email phone avatar status');

  if (payload.verifiedBadge !== undefined && updated) {
    await Product.updateMany(
      { vendor: vendor._id },
      { $set: { verifiedSeller: updated.verifiedBadge } },
    );
  }

  return updated;
};

const getAllPayoutsAdmin = async () => {
  return PayoutRequest.find()
    .populate('vendor', 'shopName shopSlug verifiedBadge commissionRate')
    .populate('user', 'name email')
    .sort('-createdAt');
};

const adminProcessPayout = async (
  payoutId: string,
  payload: {
    status: 'paid' | 'rejected';
    transactionRef?: string;
    adminNote?: string;
  },
) => {
  const payout = await PayoutRequest.findById(payoutId);
  if (!payout) {
    throw new AppError(httpStatus.NOT_FOUND, 'Payout request not found!');
  }
  if (payout.status !== 'pending') {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      `Payout request is already marked as ${payout.status}.`,
    );
  }

  payout.status = payload.status;
  payout.transactionRef = payload.transactionRef || '';
  payout.adminNote = payload.adminNote || '';
  payout.processedAt = new Date();
  await payout.save();

  if (payload.status === 'paid') {
    await VendorProfile.findByIdAndUpdate(payout.vendor, {
      $inc: {
        pendingPayout: -payout.amount,
        totalWithdrawn: payout.amount,
      },
    });
  } else if (payload.status === 'rejected') {
    await VendorProfile.findByIdAndUpdate(payout.vendor, {
      $inc: {
        pendingPayout: -payout.amount,
      },
    });
  }

  return payout;
};

export const VendorServices = {
  generateUniqueShopSlug,
  computeAvailableBalance,
  getMyVendorProfile,
  updateMyVendorProfile,
  getMyVendorAnalytics,
  getMyPayouts,
  requestPayout,
  getPublicStoreBySlug,
  getAllVendorsAdmin,
  adminUpdateVendor,
  getAllPayoutsAdmin,
  adminProcessPayout,
};
