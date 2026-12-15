import jwt, { JwtPayload } from 'jsonwebtoken';
import config from '../config';

/**
 * Extracts optional authenticated userId from a Bearer Authorization header.
 * Returns undefined for guests or invalid/expired tokens.
 */
export function extractOptionalUserId(authHeader?: string): string | undefined {
  if (!authHeader) return undefined;
  const token = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : authHeader.trim();
  if (!token) return undefined;
  try {
    const decoded = jwt.verify(
      token,
      config.jwt_access_secret as string,
    ) as JwtPayload;
    return typeof decoded.userId === 'string' ? decoded.userId : undefined;
  } catch {
    return undefined;
  }
}
