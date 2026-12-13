import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';
import httpStatus from 'http-status';
import config from '../config';
import AppError from '../errors/AppError';

cloudinary.config({
  cloud_name: config.cloudinary.cloud_name,
  api_key: config.cloudinary.api_key,
  api_secret: config.cloudinary.api_secret,
});

export const uploadBufferToCloudinary = (
  buffer: Buffer,
  folder = 'electro-ecommerce',
): Promise<UploadApiResponse> => {
  if (
    !config.cloudinary.cloud_name ||
    !config.cloudinary.api_key ||
    !config.cloudinary.api_secret
  ) {
    throw new AppError(
      httpStatus.INTERNAL_SERVER_ERROR,
      'Cloudinary credentials are not configured on the server.',
    );
  }

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
      },
      (error, result) => {
        if (error || !result) {
          reject(
            new AppError(
              httpStatus.BAD_GATEWAY,
              error?.message || 'Cloudinary image upload failed.',
            ),
          );
          return;
        }
        resolve(result);
      },
    );

    uploadStream.end(buffer);
  });
};
