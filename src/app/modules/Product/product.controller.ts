import httpStatus from 'http-status';
import catchAsync from '../../utlis/catchAsync';
import sendResponse from '../../utlis/sendResponse';
import { ProductServices } from './product.service';
import {
  generateFacebookCaptionWithGemini,
  getFacebookConnectionStatus,
  publishProductToFacebookPage,
} from './product.social';

const getAllProducts = catchAsync(async (req, res) => {
  const result = await ProductServices.getAllProductsFromDB(req.query);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Products retrieved successfully!',
    meta: result.meta,
    data: result.data,
  });
});

const getProductBySlug = catchAsync(async (req, res) => {
  const result = await ProductServices.getProductBySlug(req.params.slug);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Product retrieved successfully!',
    data: result,
  });
});

const createProduct = catchAsync(async (req, res) => {
  const result = await ProductServices.createProduct(req.body);
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: 'Product created successfully!',
    data: result,
  });
});

const updateProduct = catchAsync(async (req, res) => {
  const result = await ProductServices.updateProduct(req.params.id, req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Product updated successfully!',
    data: result,
  });
});

const deleteProduct = catchAsync(async (req, res) => {
  await ProductServices.deleteProduct(req.params.id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Product deleted successfully!',
    data: null,
  });
});

const imageSearch = catchAsync(async (req, res) => {
  const result = await ProductServices.imageSearchProducts(
    req.file,
    typeof req.body?.keyword === 'string' ? req.body.keyword : undefined,
  );
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Visual product matches retrieved successfully!',
    data: result,
  });
});

const getFacebookStatus = catchAsync(async (_req, res) => {
  const result = await getFacebookConnectionStatus();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Facebook connection status retrieved.',
    data: result,
  });
});

const generateFacebookCaption = catchAsync(async (req, res) => {
  const result = await generateFacebookCaptionWithGemini(req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'AI Facebook caption generated successfully!',
    data: result,
  });
});

const publishToFacebook = catchAsync(async (req, res) => {
  const result = await publishProductToFacebookPage({
    productId: req.params.id,
    caption: req.body?.caption,
    language: req.body?.language,
  });
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Product published to Facebook Page successfully!',
    data: result,
  });
});

export const ProductControllers = {
  getAllProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
  imageSearch,
  getFacebookStatus,
  generateFacebookCaption,
  publishToFacebook,
};
