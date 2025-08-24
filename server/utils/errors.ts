import { createError } from 'h3';
import { ZodError } from 'zod';

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  constructor(message: string, statusCode: number = 500, isOperational: boolean = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400);
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found') {
    super(message, 404);
  }
}

export class ConflictError extends AppError {
  constructor(message: string = 'Resource already exists') {
    super(message, 409);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized') {
    super(message, 401);
  }
}

export function handleError(error: unknown) {
  console.error('Error occurred:', error);

  if (error instanceof ZodError) {
    const firstError = error.issues[0];
    if (!firstError) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Validation failed: Unknown validation error',
      });
    }
    const message = `Validation failed: ${firstError.path.join('.')} - ${firstError.message}`;
    throw createError({
      statusCode: 400,
      statusMessage: message,
    });
  }

  if (error instanceof AppError) {
    throw createError({
      statusCode: error.statusCode,
      statusMessage: error.message,
    });
  }

  if (error instanceof Error) {
    console.error('Unexpected error:', error.stack);
    
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal server error',
    });
  }

  throw createError({
    statusCode: 500,
    statusMessage: 'An unexpected error occurred',
  });
}

export function createApiResponse<T>(data: T, message?: string) {
  return {
    success: true,
    data,
    message,
  };
}

export function createErrorResponse(message: string, statusCode: number = 500) {
  return {
    success: false,
    error: message,
    statusCode,
  };
}
