import httpStatus from 'http-status';
import catchAsync from '../../utlis/catchAsync';
import sendResponse from '../../utlis/sendResponse';
import { AddressServices } from './address.service';

const getMyAddresses = catchAsync(async (req, res) => {
  const result = await AddressServices.getMyAddresses(req.user.userId);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Addresses retrieved successfully!',
    data: result,
  });
});

const createAddress = catchAsync(async (req, res) => {
  const result = await AddressServices.createAddress(req.user.userId, req.body);
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: 'Address added successfully!',
    data: result,
  });
});

const updateAddress = catchAsync(async (req, res) => {
  const result = await AddressServices.updateAddress(
    req.user.userId,
    String(req.params.id),
    req.body,
  );
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Address updated successfully!',
    data: result,
  });
});

const setDefaultAddress = catchAsync(async (req, res) => {
  const result = await AddressServices.setDefaultAddress(
    req.user.userId,
    String(req.params.id),
  );
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Default shipping address updated!',
    data: result,
  });
});

const deleteAddress = catchAsync(async (req, res) => {
  await AddressServices.deleteAddress(req.user.userId, String(req.params.id));
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Address deleted successfully!',
    data: null,
  });
});

export const AddressControllers = {
  getMyAddresses,
  createAddress,
  updateAddress,
  setDefaultAddress,
  deleteAddress,
};
