import type { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { ZodError } from 'zod';
import type { ApiErrorDetail } from '@petworld/types';
import { env } from '../config/env.js';
import { AppError } from '../utils/appError.js';
import { sendError } from '../utils/apiResponse.js';

export function notFoundHandler(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    sendError(res, {
      statusCode: err.statusCode,
      message: err.message,
      errors: err.errors,
    });
    return;
  }

  if (err instanceof ZodError) {
    const errors: ApiErrorDetail[] = err.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    sendError(res, {
      statusCode: 400,
      message: 'Validation failed',
      errors,
    });
    return;
  }

  if (
    err instanceof SyntaxError &&
    'status' in err &&
    (err as { status?: number }).status === 400
  ) {
    sendError(res, {
      statusCode: 400,
      message: 'Invalid JSON payload',
    });
    return;
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const errors: ApiErrorDetail[] = Object.values(err.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
    sendError(res, {
      statusCode: 400,
      message: 'Database validation failed',
      errors,
    });
    return;
  }

  if (err instanceof mongoose.Error.CastError) {
    sendError(res, {
      statusCode: 400,
      message: `Invalid value for ${err.path}`,
    });
    return;
  }

  console.error('[API Error]', err);

  const fallbackMessage =
    !env.isProduction && err instanceof Error
      ? err.message
      : 'Internal server error';

  sendError(res, {
    statusCode: 500,
    message: fallbackMessage,
  });
}
