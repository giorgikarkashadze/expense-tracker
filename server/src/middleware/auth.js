import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

/** Requires a valid "Authorization: Bearer <token>" header. Sets req.userId. */
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(ApiError.unauthorized('Authentication required'));
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    req.userId = Number(payload.sub);
    next();
  } catch {
    next(ApiError.unauthorized('Invalid or expired token'));
  }
}

export const signToken = (userId) =>
  jwt.sign({ sub: String(userId) }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
