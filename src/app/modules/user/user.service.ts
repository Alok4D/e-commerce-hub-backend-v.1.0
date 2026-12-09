import httpStatus from 'http-status';
import QueryBuilder from '../../builder/QueryBuilder';
import AppError from '../../errors/AppError';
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
  payload: { name?: string; phone?: string; avatar?: string },
) => {
  const user = await User.findById(userId);
  if (!user || user.isDeleted) {
    throw new AppError(httpStatus.NOT_FOUND, 'User not found!');
  }

  const allowedUpdates: Record<string, unknown> = {};
  if (payload.name !== undefined) allowedUpdates.name = payload.name;
  if (payload.phone !== undefined) allowedUpdates.phone = payload.phone;
  if (payload.avatar !== undefined) allowedUpdates.avatar = payload.avatar;

  const updated = await User.findByIdAndUpdate(userId, allowedUpdates, {
    new: true,
    runValidators: true,
  });

  return updated;
};

const getAllUsersFromDB = async (query: Record<string, unknown>) => {
  const baseQuery = User.find({ isDeleted: false });

  const userQuery = new QueryBuilder(baseQuery, query)
    .search(UserSearchableFields)
    .filter()
    .sort()
    .paginate()
    .fields();

  const data = await userQuery.modelQuery;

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
  getAllUsersFromDB,
  getSingleUserFromDB,
  changeUserStatus,
  changeUserRole,
};
