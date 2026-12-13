import httpStatus from 'http-status';
import AppError from '../../errors/AppError';
import catchAsync from '../../utlis/catchAsync';
import { uploadBufferToCloudinary } from '../../utlis/cloudinary';
import sendResponse from '../../utlis/sendResponse';

const uploadSingleImage = catchAsync(async (req, res) => {
  if (!req.file) {
    throw new AppError(httpStatus.BAD_REQUEST, 'Please attach an image file.');
  }

  const folder =
    typeof req.body?.folder === 'string' && req.body.folder.trim()
      ? req.body.folder.trim()
      : 'electro-ecommerce';

  const result = await uploadBufferToCloudinary(req.file.buffer, folder);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Image uploaded successfully!',
    data: {
      url: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height,
    },
  });
});

const uploadMultipleImages = catchAsync(async (req, res) => {
  const files = req.files as Express.Multer.File[] | undefined;
  if (!files || files.length === 0) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'Please attach at least one image file.',
    );
  }

  const folder =
    typeof req.body?.folder === 'string' && req.body.folder.trim()
      ? req.body.folder.trim()
      : 'electro-ecommerce/products';

  const results = await Promise.all(
    files.map((file) => uploadBufferToCloudinary(file.buffer, folder)),
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Images uploaded successfully!',
    data: results.map((r) => ({
      url: r.secure_url,
      publicId: r.public_id,
      width: r.width,
      height: r.height,
    })),
  });
});

export const UploadControllers = {
  uploadSingleImage,
  uploadMultipleImages,
};
