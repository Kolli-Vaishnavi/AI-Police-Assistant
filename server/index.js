import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

dotenv.config();

// Try to import database, but don't fail if it's not configured
let pool = null;
let dbAvailable = false;
try {
  const dbModule = await import('./config/database.js');
  pool = dbModule.default;
  dbAvailable = true;
  console.log('✅ Database module loaded');
} catch (error) {
  console.log('⚠️  Database not configured - running in basic mode');
  console.log('   AI features will work, but data won\'t be persisted');
}

// Routes
import firRoutes from './routes/fir.js';
import legalRoutes from './routes/legal.js';
import caseRoutes from './routes/case.js';
import vehicleRoutes from './routes/vehicle.js';
import scheduleRoutes from './routes/schedule.js';
import spamRoutes from './routes/spam.js';

// Optional routes (require database)
let authRoutes = null;
let casesRoutes = null;
if (dbAvailable) {
  try {
    authRoutes = (await import('./routes/auth.js')).default;
    casesRoutes = (await import('./routes/cases.js')).default;
  } catch (error) {
    console.log('⚠️  Advanced routes not available without database');
  }
}

const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet());

// CORS configuration
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? process.env.FRONTEND_URL 
    : ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', limiter);

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static files for uploads
app.use('/uploads', express.static('uploads'));

// API Routes - Basic features (always available)
app.use('/api/fir', firRoutes);
app.use('/api/legal', legalRoutes);
app.use('/api/case', caseRoutes); // Case summarizer (AI feature)
app.use('/api/vehicle', vehicleRoutes);
app.use('/api/schedule', scheduleRoutes);
app.use('/api/spam', spamRoutes);

// Advanced routes (require database)
if (dbAvailable && authRoutes && casesRoutes) {
  app.use('/api/auth', authRoutes);
  app.use('/api/cases', casesRoutes);
  app.use('/api/firs', firRoutes);
  console.log('✅ Advanced routes enabled (auth, cases)');
}

// Health check
app.get('/health', async (req, res) => {
  let dbStatus = 'not configured';
  
  if (dbAvailable && pool) {
    try {
      await pool.query('SELECT 1');
      dbStatus = 'connected';
    } catch (error) {
      dbStatus = 'error: ' + error.message;
    }
  }
  
  res.json({
    success: true,
    data: {
      status: 'ok',
      message: 'Police AI Assistant API is running',
      database: dbStatus,
      mode: dbAvailable ? 'full' : 'basic',
      timestamp: new Date().toISOString()
    }
  });
});

// API documentation endpoint
app.get('/api', (req, res) => {
  res.json({
    name: 'Police AI Assistant API',
    version: '2.0.0',
    endpoints: {
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        logout: 'POST /api/auth/logout',
        refresh: 'POST /api/auth/refresh',
        me: 'GET /api/auth/me',
        changePassword: 'POST /api/auth/change-password'
      },
      cases: {
        list: 'GET /api/cases',
        get: 'GET /api/cases/:id',
        create: 'POST /api/cases',
        update: 'PUT /api/cases/:id',
        assign: 'POST /api/cases/:id/assign',
        stats: 'GET /api/cases/stats/dashboard'
      },
      firs: {
        list: 'GET /api/firs',
        get: 'GET /api/firs/:id',
        transcribe: 'POST /api/fir/transcribe',
        generate: 'POST /api/fir/generate',
        updateStatus: 'PATCH /api/firs/:id/status',
        linkCase: 'POST /api/firs/:id/link-case'
      },
      legal: {
        query: 'POST /api/legal/query'
      },
      caseSummarizer: {
        summarize: 'POST /api/case/summarize'
      },
      vehicle: {
        identify: 'POST /api/vehicle/identify',
        search: 'GET /api/vehicle/search',
        stolen: 'GET /api/vehicle/stolen'
      },
      schedule: {
        generate: 'POST /api/schedule/generate'
      }
    }
  });
});

// 404 handler
app.use(notFoundHandler);

// Global error handler (must be last)
app.use(errorHandler);

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    if (dbAvailable && pool) {
      pool.end(() => {
        console.log('Database pool closed');
        process.exit(0);
      });
    } else {
      process.exit(0);
    }
  });
});

const server = app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════╗
║                                                       ║
║   🚔 Police AI Assistant API Server                  ║
║                                                       ║
║   Server:    http://localhost:${PORT}                    ║
║   Health:    http://localhost:${PORT}/health             ║
║   API Docs:  http://localhost:${PORT}/api                ║
║   Environment: ${process.env.NODE_ENV || 'development'}                          ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝
  `);
});

export default app;
