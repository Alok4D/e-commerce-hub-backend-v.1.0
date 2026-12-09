import { OAuth2Client } from 'google-auth-library';
import httpStatus from 'http-status';
import jwt, { SignOptions } from 'jsonwebtoken';
import config from '../../config';
import AppError from '../../errors/AppError';
import { TJwtPayload } from './auth.interface';

export const createToken = (
  jwtPayload: TJwtPayload,
  secret: string,
  expiresIn: string,
) => {
  return jwt.sign(jwtPayload, secret, {
    expiresIn,
  } as SignOptions);
};

export type TGoogleProfile = {
  googleId: string;
  email: string;
  name: string;
  avatar: string;
  emailVerified: boolean;
};

export const verifyGoogleIdToken = async (
  idToken: string,
): Promise<TGoogleProfile> => {
  if (!config.google_client_id) {
    throw new AppError(
      httpStatus.SERVICE_UNAVAILABLE,
      'GOOGLE_CLIENT_ID is not configured on the server.',
    );
  }

  const client = new OAuth2Client(config.google_client_id);

  try {
    const ticket = await client.verifyIdToken({
      idToken,
      audience: config.google_client_id,
    });

    const payload = ticket.getPayload();
    if (!payload || !payload.email || !payload.sub) {
      throw new AppError(
        httpStatus.UNAUTHORIZED,
        'Invalid Google ID token payload!',
      );
    }

    return {
      googleId: payload.sub,
      email: payload.email.toLowerCase().trim(),
      name: payload.name || payload.email.split('@')[0],
      avatar: payload.picture || '',
      emailVerified: Boolean(payload.email_verified),
    };
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(
      httpStatus.UNAUTHORIZED,
      'Failed to verify Google ID token!',
    );
  }
};
