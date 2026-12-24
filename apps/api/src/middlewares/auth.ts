import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import type { AuthContext, UserRole } from '@petworld/types';
import { env } from '../config/env.js';
import { AppError } from '../utils/appError.js';

const VALID_ROLES = new Set<UserRole>([
  'CUSTOMER',
  'SELLER',
  'SHELTER',
  'SERVICE_PROVIDER',
  'DELIVERY_PARTNER',
  'ADMIN',
  'SUPER_ADMIN',
]);

const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;

export function isAdminRole(role?: UserRole): boolean {
  return role === 'ADMIN' || role === 'SUPER_ADMIN';
}

function extractBearerToken(req: Request): string | null {
  const authHeader = req.header('authorization');
  if (!authHeader) return null;
  const [scheme, token] = authHeader.split(' ');
  if (scheme !== 'Bearer' || !token?.trim()) return null;
  return token.trim();
}

function verifyAccessToken(token: string): AuthContext {
  if (!env.JWT_ACCESS_SECRET) {
    throw new AppError(
      'Authentication is not configured on this server (missing JWT_ACCESS_SECRET)',
      503,
    );
  }

  let decoded: string | jwt.JwtPayload;
  try {
    decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);
  } catch {
    throw new AppError('Invalid or expired access token', 401);
  }

  if (typeof decoded === 'string' || !decoded) {
    throw new AppError('Invalid token payload', 401);
  }

  const userId =
    typeof decoded.sub === 'string'
      ? decoded.sub
      : typeof decoded.userId === 'string'
        ? decoded.userId
        : null;
  const role = decoded.role as UserRole | undefined;

  if (!userId || !OBJECT_ID_REGEX.test(userId) || !role || !VALID_ROLES.has(role)) {
    throw new AppError('Invalid token claims', 401);
  }

  const sellerId =
    typeof decoded.sellerId === 'string' && OBJECT_ID_REGEX.test(decoded.sellerId)
      ? decoded.sellerId
      : undefined;
  const shelterId =
    typeof decoded.shelterId === 'string' && OBJECT_ID_REGEX.test(decoded.shelterId)
      ? decoded.shelterId
      : undefined;

  return {
    userId,
    role,
    email: typeof decoded.email === 'string' ? decoded.email : undefined,
    sellerId,
    shelterId,
  };
}

export function getAuthContext(res: Response): AuthContext | undefined {
  return res.locals.auth as AuthContext | undefined;
}

export function requireAuthContext(res: Response): AuthContext {
  const auth = getAuthContext(res);
  if (!auth) {
    throw new AppError('Authentication required', 401);
  }
  return auth;
}

export function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const token = extractBearerToken(req);
  if (!token) {
    next(new AppError('Authentication token is required', 401));
    return;
  }

  try {
    res.locals.auth = verifyAccessToken(token);
    next();
  } catch (error) {
    next(error);
  }
}

export function optionalAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const token = extractBearerToken(req);
  if (!token) {
    next();
    return;
  }

  try {
    res.locals.auth = verifyAccessToken(token);
    next();
  } catch (error) {
    next(error);
  }
}

export function requireRole(...allowedRoles: UserRole[]) {
  return (_req: Request, res: Response, next: NextFunction): void => {
    const auth = getAuthContext(res);
    if (!auth) {
      next(new AppError('Authentication required', 401));
      return;
    }

    if (!allowedRoles.includes(auth.role)) {
      next(new AppError('You do not have permission to perform this action', 403));
      return;
    }

    next();
  };
}
