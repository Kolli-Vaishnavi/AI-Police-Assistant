/**
 * Centralized error handling middleware
 * Provides consistent error responses across the application
 */

/**
 * Custom error class for application-specific errors
 */
export class AppError extends Error {
  constructor(message, statusCode = 500, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Global error handler middleware
 * Must be used after all routes
 */
export const errorHandler = (err, req, res, next) => {
  // Set default error values
  err.statusCode = err.statusCode || err.status || 500;
  err.status = err.status || (err.statusCode >= 500 ? 'error' : 'fail');
  
  // Log error details
  if (process.env.NODE_ENV === 'development') {
    console.error('Error Details:', {
      message: err.message,
      stack: err.stack,
      statusCode: err.statusCode,
      path: req.path,
      method: req.method
    });
  } else {
    console.error('Error:', err.message);
  }
  
  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    err.statusCode = 403;
    err.message = 'Invalid token';
  }
  
  if (err.name === 'TokenExpiredError') {
    err.statusCode = 403;
    err.message = 'Token expired';
  }
  
  // Handle validation errors (express-validator)
  if (err.name === 'ValidationError' || err.array) {
    err.statusCode = 400;
    err.message = 'Validation failed';
  }
  
  // Handle database errors
  if (err.code === '23505') { // PostgreSQL unique violation
    err.statusCode = 409;
    err.message = 'Duplicate entry - resource already exists';
  }
  
  if (err.code === '23503') { // PostgreSQL foreign key violation
    err.statusCode = 400;
    err.message = 'Invalid reference - related resource does not exist';
  }
  
  // Send error response
  const response = {
    success: false,
    error: err.message || 'Internal Server Error'
  };
  
  // Include validation details if available
  if (err.array && Array.isArray(err.array())) {
    response.details = err.array().map(err => ({
      field: err.path || err.param,
      message: err.msg
    }));
  }
  
  // Include stack trace in development
  if (process.env.NODE_ENV === 'development') {
    response.stack = err.stack;
  }
  
  res.status(err.statusCode).json(response);
};

/**
 * Async handler wrapper to catch errors in async route handlers
 * Usage: wrapAsync(async (req, res, next) => { ... })
 */
export const wrapAsync = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * 404 Not Found handler
 */
export const notFoundHandler = (req, res, next) => {
  const err = new AppError(
    `Route ${req.method} ${req.url} not found`,
    404
  );
  next(err);
};
