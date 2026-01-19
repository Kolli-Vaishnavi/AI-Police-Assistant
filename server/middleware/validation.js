import { validationResult } from 'express-validator';
import { AppError } from './errorHandler.js';

// Validation error handler
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const error = new AppError('Validation failed', 400);
    error.array = errors.array();
    return next(error);
  }
  
  next();
};

// Sanitize output - remove sensitive fields
export const sanitizeUser = (user) => {
  const { password_hash, password_reset_token, ...sanitized } = user;
  return sanitized;
};

// Sanitize array of users
export const sanitizeUsers = (users) => {
  return users.map(sanitizeUser);
};
