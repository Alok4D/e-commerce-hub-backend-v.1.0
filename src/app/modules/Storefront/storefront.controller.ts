import httpStatus from 'http-status';
import catchAsync from '../../utlis/catchAsync';
import sendResponse from '../../utlis/sendResponse';
import { StorefrontServices } from './storefront.service';

const getHomeStorefrontData = catchAsync(async (_req, res) => {
  const result = await StorefrontServices.getHomeStorefrontData();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Storefront home data retrieved successfully!',
    data: result,
  });
});

const getAdminStorefrontData = catchAsync(async (_req, res) => {
  const result = await StorefrontServices.getAdminStorefrontData();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Admin storefront banners & settings retrieved!',
    data: result,
  });
});

const updateSettings = catchAsync(async (req, res) => {
  const result = await StorefrontServices.updateSettings(req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Storefront variant settings updated successfully!',
    data: result,
  });
});

const createBanner = catchAsync(async (req, res) => {
  const result = await StorefrontServices.createBanner(req.body);
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: 'Storefront banner created successfully!',
    data: result,
  });
});

const updateBanner = catchAsync(async (req, res) => {
  const result = await StorefrontServices.updateBanner(String(req.params.id), req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Storefront banner updated successfully!',
    data: result,
  });
});

const deleteBanner = catchAsync(async (req, res) => {
  await StorefrontServices.deleteBanner(String(req.params.id));
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Storefront banner deleted successfully!',
    data: null,
  });
});

export const StorefrontControllers = {
  getHomeStorefrontData,
  getAdminStorefrontData,
  updateSettings,
  createBanner,
  updateBanner,
  deleteBanner,
};
