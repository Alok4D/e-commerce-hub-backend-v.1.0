import httpStatus from 'http-status';
import catchAsync from '../../utlis/catchAsync';
import sendResponse from '../../utlis/sendResponse';
import { BrandServices } from './brand.service';

const getAllBrands = catchAsync(async (req, res) => {
  const result = await BrandServices.getAllBrands(req.query);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Brands retrieved successfully!',
    data: result,
  });
});

const createBrand = catchAsync(async (req, res) => {
  const result = await BrandServices.createBrand(req.body);
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: 'Brand created successfully!',
    data: result,
  });
});

const updateBrand = catchAsync(async (req, res) => {
  const result = await BrandServices.updateBrand(String(req.params.id), req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Brand updated successfully!',
    data: result,
  });
});

const deleteBrand = catchAsync(async (req, res) => {
  await BrandServices.deleteBrand(String(req.params.id));
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Brand deleted successfully!',
    data: null,
  });
});

export const BrandControllers = {
  getAllBrands,
  createBrand,
  updateBrand,
  deleteBrand,
};
