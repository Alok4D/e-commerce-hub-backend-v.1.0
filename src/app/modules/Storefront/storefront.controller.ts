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

const updateBanner = catchAsync(async (req, res) => {
  const result = await StorefrontServices.updateBanner(req.params.id, req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Storefront banner updated successfully!',
    data: result,
  });
});

export const StorefrontControllers = {
  getHomeStorefrontData,
  updateBanner,
};
