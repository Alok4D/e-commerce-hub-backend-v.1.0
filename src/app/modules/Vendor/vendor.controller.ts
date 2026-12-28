import httpStatus from 'http-status';
import catchAsync from '../../utlis/catchAsync';
import sendResponse from '../../utlis/sendResponse';
import { VendorServices } from './vendor.service';

const getMyProfile = catchAsync(async (req, res) => {
  const result = await VendorServices.getMyVendorProfile(req.user.userId);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Vendor profile retrieved successfully!',
    data: result,
  });
});

const updateMyProfile = catchAsync(async (req, res) => {
  const result = await VendorServices.updateMyVendorProfile(
    req.user.userId,
    req.body,
  );
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Vendor profile updated successfully!',
    data: result,
  });
});

const getMyAnalytics = catchAsync(async (req, res) => {
  const result = await VendorServices.getMyVendorAnalytics(req.user.userId);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Vendor dashboard analytics retrieved!',
    data: result,
  });
});

const getMyPayouts = catchAsync(async (req, res) => {
  const result = await VendorServices.getMyPayouts(req.user.userId);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Vendor wallet & payouts retrieved!',
    data: result,
  });
});

const requestPayout = catchAsync(async (req, res) => {
  const result = await VendorServices.requestPayout(req.user.userId, req.body);
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: 'Payout withdrawal request submitted!',
    data: result,
  });
});

const getPublicStore = catchAsync(async (req, res) => {
  const result = await VendorServices.getPublicStoreBySlug(
    String(req.params.slug),
    req.query,
  );
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Store details retrieved successfully!',
    data: result,
  });
});

const getAllVendorsAdmin = catchAsync(async (req, res) => {
  const status =
    typeof req.query.status === 'string' ? req.query.status : undefined;
  const result = await VendorServices.getAllVendorsAdmin(status);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Vendors retrieved successfully!',
    data: result,
  });
});

const adminUpdateVendor = catchAsync(async (req, res) => {
  const result = await VendorServices.adminUpdateVendor(String(req.params.id), req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Vendor store updated successfully!',
    data: result,
  });
});

const getAllPayoutsAdmin = catchAsync(async (_req, res) => {
  const result = await VendorServices.getAllPayoutsAdmin();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Payout requests retrieved successfully!',
    data: result,
  });
});

const adminProcessPayout = catchAsync(async (req, res) => {
  const result = await VendorServices.adminProcessPayout(
    String(req.params.id),
    req.body,
  );
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Payout request processed!',
    data: result,
  });
});

export const VendorControllers = {
  getMyProfile,
  updateMyProfile,
  getMyAnalytics,
  getMyPayouts,
  requestPayout,
  getPublicStore,
  getAllVendorsAdmin,
  adminUpdateVendor,
  getAllPayoutsAdmin,
  adminProcessPayout,
};
