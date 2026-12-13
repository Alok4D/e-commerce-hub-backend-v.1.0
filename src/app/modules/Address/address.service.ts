import httpStatus from 'http-status';
import AppError from '../../errors/AppError';
import { TAddress } from './address.interface';
import { Address } from './address.model';

const getMyAddresses = async (userId: string) => {
  return Address.find({ user: userId }).sort({ isDefault: -1, createdAt: -1 });
};

const createAddress = async (
  userId: string,
  payload: Omit<TAddress, '_id' | 'user'>,
) => {
  const existingCount = await Address.countDocuments({ user: userId });
  const shouldBeDefault = existingCount === 0 || Boolean(payload.isDefault);

  if (shouldBeDefault) {
    await Address.updateMany({ user: userId }, { isDefault: false });
  }

  return Address.create({
    ...payload,
    user: userId,
    isDefault: shouldBeDefault,
  });
};

const updateAddress = async (
  userId: string,
  addressId: string,
  payload: Partial<TAddress>,
) => {
  const existing = await Address.findOne({ _id: addressId, user: userId });
  if (!existing) {
    throw new AppError(httpStatus.NOT_FOUND, 'Shipping address not found!');
  }

  if (payload.isDefault) {
    await Address.updateMany({ user: userId }, { isDefault: false });
  }

  return Address.findByIdAndUpdate(addressId, payload, {
    new: true,
    runValidators: true,
  });
};

const setDefaultAddress = async (userId: string, addressId: string) => {
  const existing = await Address.findOne({ _id: addressId, user: userId });
  if (!existing) {
    throw new AppError(httpStatus.NOT_FOUND, 'Shipping address not found!');
  }

  await Address.updateMany({ user: userId }, { isDefault: false });
  return Address.findByIdAndUpdate(
    addressId,
    { isDefault: true },
    { new: true },
  );
};

const deleteAddress = async (userId: string, addressId: string) => {
  const existing = await Address.findOneAndDelete({
    _id: addressId,
    user: userId,
  });
  if (!existing) {
    throw new AppError(httpStatus.NOT_FOUND, 'Shipping address not found!');
  }

  if (existing.isDefault) {
    const fallback = await Address.findOne({ user: userId }).sort({
      createdAt: -1,
    });
    if (fallback) {
      await Address.findByIdAndUpdate(fallback._id, { isDefault: true });
    }
  }

  return existing;
};

export const AddressServices = {
  getMyAddresses,
  createAddress,
  updateAddress,
  setDefaultAddress,
  deleteAddress,
};
