import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/apiError.js';
import { ZodError } from 'zod';

export const errorHandler = (
  err: Error | ApiError | ZodError,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction
): void => {
  console.error(`[Error] ${req.method} ${req.originalUrl}:`, err);

  // Handle Zod validation errors
  if (err instanceof ZodError) {
    const formattedErrors = err.issues.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));
    res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formattedErrors,
    });
    return;
  }

  // Handle Custom ApiError
  if (err instanceof ApiError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errors: err.errors,
    });
    return;
  }

  // Handle Mongoose CastError / Duplicate Key
  const anyErr = err as unknown as Record<string, unknown>;
  if (anyErr.name === 'CastError') {
    res.status(400).json({
      success: false,
      message: `Invalid ID format for: ${anyErr.path}`,
    });
    return;
  }
  if (anyErr.code === 11000) {
    const field = Object.keys(anyErr.keyValue || {})[0] || 'field';
    res.status(409).json({
      success: false,
      message: `Duplicate value entered for ${field}. Please use another value.`,
    });
    return;
  }

  // Fallback 500 error
  res.status(500).json({
    success: false,
    message: process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
  });
};
