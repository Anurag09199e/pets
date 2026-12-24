import type { ApiErrorDetail } from '@petworld/types';

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  public readonly errors?: ApiErrorDetail[];

  constructor(
    message: string,
    statusCode = 500,
    options?: {
      isOperational?: boolean;
      errors?: ApiErrorDetail[];
    },
  ) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.isOperational = options?.isOperational ?? true;
    this.errors = options?.errors;
    Error.captureStackTrace(this, this.constructor);
  }
}
