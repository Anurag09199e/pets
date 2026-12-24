import type { Response } from 'express';
import type { ApiErrorDetail, ApiResponse } from '@petworld/types';

export function sendSuccess<T>(
  res: Response,
  options: {
    statusCode?: number;
    message: string;
    data?: T;
  },
): Response {
  const payload: ApiResponse<T> = {
    success: true,
    message: options.message,
    data: options.data,
    requestId: res.locals.requestId as string | undefined,
    timestamp: new Date().toISOString(),
  };

  return res.status(options.statusCode ?? 200).json(payload);
}

export function sendError(
  res: Response,
  options: {
    statusCode: number;
    message: string;
    errors?: ApiErrorDetail[];
  },
): Response {
  const payload: ApiResponse = {
    success: false,
    message: options.message,
    errors: options.errors,
    requestId: res.locals.requestId as string | undefined,
    timestamp: new Date().toISOString(),
  };

  return res.status(options.statusCode).json(payload);
}
