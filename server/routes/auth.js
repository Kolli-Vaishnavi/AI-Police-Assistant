import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { body } from 'express-validator';
import { query } from '../config/database.js';
import { validate, sanitizeUser } from '../middleware/validation.js';
import { authenticateToken } from '../middleware/auth.js';
import { logFailedLogin, logSuccessfulLogin } from '../middleware/audit.js';
import { AppError, wrapAsync } from '../middleware/errorHandler.js';

const router = express.Router();

// Register new user (admin only in production, open for demo)
router.post('/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role').optional().isIn(['superadmin', 'admin', 'officer', 'dispatcher', 'public']).withMessage('Invalid role'),
  ],
  validate,
  wrapAsync(async (req, res, next) => {
    const { name, email, password, role = 'public', station_id, badge_number, rank, phone } = req.body;

    // Check if user already exists
    const existingUser = await query('SELECT id FROM users WHERE email = $1', [email]);
    if (existingUser.rows.length > 0) {
      return next(new AppError('Email already registered', 400));
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, parseInt(process.env.BCRYPT_ROUNDS) || 10);

    // Create user
    const result = await query(
      `INSERT INTO users (name, email, password_hash, role, station_id, badge_number, rank, phone)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, name, email, role, station_id, badge_number, rank, phone, is_active, created_at`,
      [name, email, password_hash, role, station_id || null, badge_number || null, rank || null, phone || null]
    );

    const user = result.rows[0];

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: { user: sanitizeUser(user) }
    });
  })
);

// Login
router.post('/login',
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validate,
  wrapAsync(async (req, res, next) => {
    const { email, password } = req.body;
    const ipAddress = req.ip || req.connection.remoteAddress;
    const userAgent = req.get('user-agent');

    // Get user
    const userResult = await query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );

    if (userResult.rows.length === 0) {
      await logFailedLogin(email, ipAddress, userAgent);
      return next(new AppError('Invalid credentials', 401));
    }

    const user = userResult.rows[0];

    // Check if user is active
    if (!user.is_active) {
      await logFailedLogin(email, ipAddress, userAgent);
      return next(new AppError('Account is inactive', 401));
    }

    // Verify password
    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      await logFailedLogin(email, ipAddress, userAgent);
      return next(new AppError('Invalid credentials', 401));
    }

    // Generate tokens
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    const refreshToken = jwt.sign(
      { userId: user.id },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
    );

    // Calculate expiration
    const expiresIn = process.env.JWT_EXPIRES_IN || '24h';
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + parseInt(expiresIn));

    // Create session
    await query(
      `INSERT INTO sessions (user_id, token, refresh_token, ip_address, user_agent, expires_at)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [user.id, token, refreshToken, ipAddress, userAgent, expiresAt]
    );

    // Update last login
    await query(
      'UPDATE users SET last_login = NOW() WHERE id = $1',
      [user.id]
    );

    // Log successful login
    await logSuccessfulLogin(user.id, ipAddress, userAgent);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        refreshToken,
        expiresIn,
        user: sanitizeUser(user)
      }
    });
  })
);

// Refresh token
router.post('/refresh',
  [
    body('refreshToken').notEmpty().withMessage('Refresh token is required'),
  ],
  validate,
  wrapAsync(async (req, res, next) => {
    const { refreshToken } = req.body;

    // Verify refresh token
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

    // Check if session exists
    const sessionResult = await query(
      'SELECT * FROM sessions WHERE refresh_token = $1',
      [refreshToken]
    );

    if (sessionResult.rows.length === 0) {
      return next(new AppError('Invalid refresh token', 401));
    }

    // Get user
    const userResult = await query(
      'SELECT * FROM users WHERE id = $1 AND is_active = TRUE',
      [decoded.userId]
    );

    if (userResult.rows.length === 0) {
      return next(new AppError('User not found or inactive', 401));
    }

    const user = userResult.rows[0];

    // Generate new tokens
    const newToken = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    const newRefreshToken = jwt.sign(
      { userId: user.id },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
    );

    // Update session
    const expiresIn = process.env.JWT_EXPIRES_IN || '24h';
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + parseInt(expiresIn));

    await query(
      'UPDATE sessions SET token = $1, refresh_token = $2, expires_at = $3 WHERE refresh_token = $4',
      [newToken, newRefreshToken, expiresAt, refreshToken]
    );

    res.json({
      success: true,
      message: 'Token refreshed successfully',
      data: {
        token: newToken,
        refreshToken: newRefreshToken,
        expiresIn
      }
    });
  })
);

// Logout
router.post('/logout', authenticateToken, wrapAsync(async (req, res) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  // Delete session
  await query('DELETE FROM sessions WHERE token = $1', [token]);

  res.json({
    success: true,
    message: 'Logged out successfully'
  });
}));

// Get current user profile
router.get('/me', authenticateToken, wrapAsync(async (req, res, next) => {
  const userResult = await query(
    `SELECT u.*, s.name as station_name, s.code as station_code
     FROM users u
     LEFT JOIN stations s ON u.station_id = s.id
     WHERE u.id = $1`,
    [req.user.id]
  );

  if (userResult.rows.length === 0) {
    return next(new AppError('User not found', 404));
  }

  res.json({
    success: true,
    data: { user: sanitizeUser(userResult.rows[0]) }
  });
}));

// Change password
router.post('/change-password',
  authenticateToken,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
  ],
  validate,
  wrapAsync(async (req, res, next) => {
    const { currentPassword, newPassword } = req.body;

    // Get user with password
    const userResult = await query(
      'SELECT password_hash FROM users WHERE id = $1',
      [req.user.id]
    );

    if (userResult.rows.length === 0) {
      return next(new AppError('User not found', 404));
    }

    const user = userResult.rows[0];

    // Verify current password
    const validPassword = await bcrypt.compare(currentPassword, user.password_hash);
    if (!validPassword) {
      return next(new AppError('Current password is incorrect', 401));
    }

    // Hash new password
    const newPasswordHash = await bcrypt.hash(newPassword, parseInt(process.env.BCRYPT_ROUNDS) || 10);

    // Update password
    await query(
      'UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2',
      [newPasswordHash, req.user.id]
    );

    // Invalidate all sessions except current
    const authHeader = req.headers['authorization'];
    const currentToken = authHeader && authHeader.split(' ')[1];
    await query(
      'DELETE FROM sessions WHERE user_id = $1 AND token != $2',
      [req.user.id, currentToken]
    );

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  })
);

export default router;
