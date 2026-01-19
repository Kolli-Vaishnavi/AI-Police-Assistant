import jwt from 'jsonwebtoken';
import { query } from '../config/database.js';
import { AppError } from './errorHandler.js';

// Verify JWT token
export const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return next(new AppError('Access token required', 401));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Check if session exists and is valid
    const sessionResult = await query(
      'SELECT * FROM sessions WHERE token = $1 AND expires_at > NOW()',
      [token]
    );

    if (sessionResult.rows.length === 0) {
      return next(new AppError('Invalid or expired session', 401));
    }

    // Get user details
    const userResult = await query(
      'SELECT id, name, email, role, station_id, badge_number, rank, is_active FROM users WHERE id = $1',
      [decoded.userId]
    );

    if (userResult.rows.length === 0 || !userResult.rows[0].is_active) {
      return next(new AppError('User not found or inactive', 401));
    }

    req.user = userResult.rows[0];
    next();
  } catch (error) {
    // JWT errors will be handled by errorHandler middleware
    next(error);
  }
};

// Role-based authorization
export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('Insufficient permissions', 403));
    }

    next();
  };
};

// Optional authentication (for public endpoints that can benefit from user context)
export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const userResult = await query(
        'SELECT id, name, email, role, station_id, badge_number, rank FROM users WHERE id = $1 AND is_active = TRUE',
        [decoded.userId]
      );

      if (userResult.rows.length > 0) {
        req.user = userResult.rows[0];
      }
    }
  } catch (error) {
    // Silently fail for optional auth
  }
  next();
};

// Check if user has access to sensitive data
export const checkSensitiveAccess = (req, res, next) => {
  const allowedRoles = ['superadmin', 'admin', 'officer'];
  
  if (!req.user || !allowedRoles.includes(req.user.role)) {
    return next(new AppError('Access to sensitive data denied', 403));
  }
  
  next();
};
