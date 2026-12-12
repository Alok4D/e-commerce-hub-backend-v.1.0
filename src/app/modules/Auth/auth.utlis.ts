import { OAuth2Client } from 'google-auth-library';
import httpStatus from 'http-status';
import jwt, { JwtPayload, SignOptions } from 'jsonwebtoken';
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

const FIREBASE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

let cachedFirebaseCerts: Record<string, string> = {};
let firebaseCertsExpiresAt = 0;

const getFirebasePublicCerts = async (): Promise<Record<string, string>> => {
  if (Date.now() < firebaseCertsExpiresAt && Object.keys(cachedFirebaseCerts).length > 0) {
    return cachedFirebaseCerts;
  }

  const response = await fetch(FIREBASE_CERTS_URL);
  if (!response.ok) {
    throw new AppError(
      httpStatus.BAD_GATEWAY,
      'Failed to fetch Firebase public verification certificates.',
    );
  }

  const certs = (await response.json()) as Record<string, string>;
  const cacheControl = response.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeSeconds = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;

  cachedFirebaseCerts = certs;
  firebaseCertsExpiresAt = Date.now() + maxAgeSeconds * 1000;
  return certs;
};

const verifyFirebaseIdToken = async (
  idToken: string,
  projectId: string,
): Promise<TGoogleProfile> => {
  const decodedComplete = jwt.decode(idToken, { complete: true }) as
    | { header?: { alg?: string; kid?: string }; payload?: JwtPayload }
    | null;

  const kid = decodedComplete?.header?.kid;
  if (!kid || decodedComplete?.header?.alg !== 'RS256') {
    throw new AppError(
      httpStatus.UNAUTHORIZED,
      'Invalid Firebase authentication token header!',
    );
  }

  let certs = await getFirebasePublicCerts();
  let publicCert = certs[kid];

  // Refresh certs once if key rotated recently
  if (!publicCert) {
    firebaseCertsExpiresAt = 0;
    certs = await getFirebasePublicCerts();
    publicCert = certs[kid];
  }

  if (!publicCert) {
    throw new AppError(
      httpStatus.UNAUTHORIZED,
      'Unrecognized Firebase token signing key!',
    );
  }

  const verified = jwt.verify(idToken, publicCert, {
    algorithms: ['RS256'],
    issuer: `https://securetoken.google.com/${projectId}`,
    audience: projectId,
  }) as JwtPayload & {
    email?: string;
    name?: string;
    picture?: string;
    email_verified?: boolean;
    user_id?: string;
  };

  if (!verified.sub || !verified.email) {
    throw new AppError(
      httpStatus.UNAUTHORIZED,
      'Firebase account email is missing from token!',
    );
  }

  return {
    googleId: verified.user_id || verified.sub,
    email: verified.email.toLowerCase().trim(),
    name: verified.name || verified.email.split('@')[0],
    avatar: verified.picture || '',
    emailVerified: Boolean(verified.email_verified),
  };
};

export const verifyGoogleIdToken = async (
  idToken: string,
): Promise<TGoogleProfile> => {
  const unverifiedPayload = jwt.decode(idToken) as JwtPayload | null;
  const issuer = unverifiedPayload?.iss || '';

  // Support Firebase Auth Google Sign-In tokens (securetoken.google.com/<projectId>)
  if (
    issuer.startsWith('https://securetoken.google.com/') &&
    config.firebase_project_id
  ) {
    try {
      return await verifyFirebaseIdToken(idToken, config.firebase_project_id);
    } catch (err) {
      if (err instanceof AppError) throw err;
      throw new AppError(
        httpStatus.UNAUTHORIZED,
        'Failed to verify Firebase Google Sign-In token!',
      );
    }
  }

  // Fallback: direct Google Identity Services (accounts.google.com) ID token
  if (!config.google_client_id) {
    throw new AppError(
      httpStatus.SERVICE_UNAVAILABLE,
      'Google authentication is not configured for this token issuer.',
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
