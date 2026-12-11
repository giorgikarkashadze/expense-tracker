import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { ApiError } from '../utils/ApiError.js';
import { env } from '../config/env.js';

export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // Validation errors → 400 with field-level messages
  if (err instanceof ZodError) {
    const errors = {};
    for (const issue of err.issues) {
      const field = issue.path.join('.') || '_';
      if (!errors[field]) errors[field] = issue.message;
    }
    return res.status(400).json({ message: 'Validation failed', errors });
  }

  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({ message: err.message, errors: err.details });
  }

  // Unique constraint (e.g. duplicate username/email)
  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
    return res.status(409).json({ message: 'Record already exists' });
  }

  console.error(err);
  res.status(500).json({
    message: 'Internal server error',
    ...(env.nodeEnv === 'development' && { stack: err.stack }),
  });
}
