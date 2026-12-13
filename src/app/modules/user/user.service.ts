import httpStatus from 'http-status';
import QueryBuilder from '../../builder/QueryBuilder';
import AppError from '../../errors/AppError';
import { Order } from '../Order/order.model';
import { UserSearchableFields } from './user.constant';
import { TUserRole, TUserStatus } from './user.interface';
import { User } from './user.model';

const getMe = async (userId: string) => {
  const user = await User.findById(userId);
  if (!user || user.isDeleted) {
    throw new AppError(httpStatus.NOT_FOUND, 'User not found!');
  }
  return user;
};

const updateMyProfile = async (
  userId: string,
  payload: {
    name?: string;
    phone?: string;
    avatar?: string;
    gender?: 'Male' | 'Female' | 'Other';
    dateOfBirth?: string;
  },
) => {
  const user = await User.findById(userId);
  if (!user || user.isDeleted) {
    throw new AppError(httpStatus.NOT_FOUND, 'User not found!');
  }

  const allowedUpdates: Record<string, unknown> = {};
  if (payload.name !== undefined) allowedUpdates.name = payload.name;
  if (payload.phone !== undefined) allowedUpdates.phone = payload.phone;
  if (payload.avatar !== undefined) allowedUpdates.avatar = payload.avatar;
  if (payload.gender !== undefined) allowedUpdates.gender = payload.gender;
  if (payload.dateOfBirth !== undefined) {
    allowedUpdates.dateOfBirth = payload.dateOfBirth;
  }

  const updated = await User.findByIdAndUpdate(userId, allowedUpdates, {
    new: true,
    runValidators: true,
  });

  return updated;
};

const logoutAllDevices = async (userId: string) => {
  const user = await User.findById(userId);
  if (!user || user.isDeleted) {
    throw new AppError(httpStatus.NOT_FOUND, 'User not found!');
  }
  await User.findByIdAndUpdate(userId, {
    tokensInvalidBefore: new Date(),
  });
  return null;
};

const deleteMyAccount = async (userId: string) => {
  const user = await User.findById(userId);
  if (!user || user.isDeleted) {
    throw new AppError(httpStatus.NOT_FOUND, 'User not found!');
  }
  await User.findByIdAndUpdate(userId, {
    isDeleted: true,
    tokensInvalidBefore: new Date(),
  });
  return null;
};

const getAllUsersFromDB = async (query: Record<string, unknown>) => {
  const baseQuery = User.find({ isDeleted: false });

  const userQuery = new QueryBuilder(baseQuery, query)
    .search(UserSearchableFields)
    .filter()
    .sort()
    .paginate()
    .fields();

  const users = await userQuery.modelQuery;

  const emails = users.map((u) => u.email.toLowerCase());
  const userIds = users.map((u) => u._id);

  const orders = await Order.find({
    orderStatus: { $ne: 'Cancelled' },
    $or: [{ user: { $in: userIds } }, { customerEmail: { $in: emails } }],
  }).select('user customerEmail totalAmount');

  const statsMap = new Map<string, { ordersCount: number; totalSpent: number }>();
  for (const ord of orders) {
    const keyByEmail = ord.customerEmail?.toLowerCase();
    if (keyByEmail) {
      const prev = statsMap.get(keyByEmail) || { ordersCount: 0, totalSpent: 0 };
      statsMap.set(keyByEmail, {
        ordersCount: prev.ordersCount + 1,
        totalSpent: Math.round((prev.totalSpent + ord.totalAmount) * 100) / 100,
      });
    }
  }

  const data = users.map((u) => {
    const plain = u.toJSON() as unknown as Record<string, unknown>;
    const summary = statsMap.get(u.email.toLowerCase()) || {
      ordersCount: 0,
      totalSpent: 0,
    };
    return {
      ...plain,
      ordersCount: summary.ordersCount,
      totalSpent: summary.totalSpent,
    };
  });

  const countQuery = new QueryBuilder(User.find({ isDeleted: false }), query)
    .search(UserSearchableFields)
    .filter();

  const total = await User.countDocuments(countQuery.modelQuery.getFilter());
  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 10;
  const totalPages = Math.ceil(total / limit) || 1;

  return {
    meta: {
      page,
      limit,
      total,
      totalPages,
    },
    data,
  };
};

const getSingleUserFromDB = async (id: string) => {
  const user = await User.findById(id);
  if (!user || user.isDeleted) {
    throw new AppError(httpStatus.NOT_FOUND, 'User not found!');
  }
  return user;
};

const changeUserStatus = async (
  requesterId: string,
  targetUserId: string,
  payload: { status: TUserStatus },
) => {
  if (requesterId === targetUserId && payload.status === 'blocked') {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'You cannot block your own admin account!',
    );
  }

  const user = await User.findById(targetUserId);
  if (!user || user.isDeleted) {
    throw new AppError(httpStatus.NOT_FOUND, 'User not found!');
  }

  const updated = await User.findByIdAndUpdate(
    targetUserId,
    { status: payload.status },
    { new: true, runValidators: true },
  );

  return updated;
};

const changeUserRole = async (
  requesterId: string,
  targetUserId: string,
  payload: { role: TUserRole },
) => {
  if (requesterId === targetUserId && payload.role !== 'admin') {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'You cannot demote your own admin role!',
    );
  }

  const user = await User.findById(targetUserId);
  if (!user || user.isDeleted) {
    throw new AppError(httpStatus.NOT_FOUND, 'User not found!');
  }

  const updated = await User.findByIdAndUpdate(
    targetUserId,
    { role: payload.role },
    { new: true, runValidators: true },
  );

  return updated;
};

export const UserServices = {
  getMe,
  updateMyProfile,
  logoutAllDevices,
  deleteMyAccount,
  getAllUsersFromDB,
  getSingleUserFromDB,
  changeUserStatus,
  changeUserRole,
};
