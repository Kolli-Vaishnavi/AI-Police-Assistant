import express from 'express';
import { body } from 'express-validator';
import { generateText } from '../services/gemini.js';
import { AppError, wrapAsync } from '../middleware/errorHandler.js';

// Try to import database and middleware, but don't fail if not available
let query = null;
let transaction = null;
let authenticateToken = (req, res, next) => next();
let authorize = () => (req, res, next) => next();
let optionalAuth = (req, res, next) => next();
let validate = (req, res, next) => next();
let auditLog = () => (req, res, next) => next();

try {
  const dbModule = await import('../config/database.js');
  query = dbModule.query;
  transaction = dbModule.transaction;
  const authModule = await import('../middleware/auth.js');
  authenticateToken = authModule.authenticateToken;
  authorize = authModule.authorize;
  optionalAuth = authModule.optionalAuth;
  const validationModule = await import('../middleware/validation.js');
  validate = validationModule.validate;
  const auditModule = await import('../middleware/audit.js');
  auditLog = auditModule.auditLog;
} catch (error) {
  console.log('FIR route: Running without database');
}

const router = express.Router();

// Transcribe audio (simulated)
router.post('/transcribe', optionalAuth, wrapAsync(async (req, res) => {
  const { audioText } = req.body;
  // In production, integrate actual speech-to-text API
  res.json({
    success: true,
    data: { transcription: audioText }
  });
}));

// Generate FIR document with AI and save to database
router.post('/generate',
  optionalAuth,
  [
    body('transcription').trim().notEmpty().withMessage('Transcription is required'),
    body('complainant_name').optional().trim(),
    body('complainant_phone').optional().trim(),
    body('complainant_address').optional().trim(),
    body('incident_location').optional().trim(),
  ],
  validate,
  auditLog('fir_generated', 'fir'),
  wrapAsync(async (req, res) => {
      const {
        transcription,
        complainant_name,
        complainant_phone,
        complainant_address,
        incident_location
      } = req.body;
      
      const systemContext = `You are an AI assistant for Indian Police. Generate a formal FIR (First Information Report) based on the provided details. Format it professionally with sections: FIR Number, Date/Time, Location, Complainant Details, Incident Description, Accused Details (if any), and Sections Applied.`;
      
      const prompt = `Generate a complete FIR document based on these details:\n\n${transcription}`;
      
      const firDocument = await generateText(prompt, systemContext);
      
      // Save to database if user is authenticated and database is available
      let savedFir = null;
      if (req.user && transaction) {
        try {
          const result = await transaction(async (client) => {
            // Generate FIR number
            const year = new Date().getFullYear();
            const countResult = await client.query(
              `SELECT COUNT(*) as count FROM firs WHERE EXTRACT(YEAR FROM created_at) = $1`,
              [year]
            );
            const firNumber = `FIR-${year}-${String(parseInt(countResult.rows[0].count) + 1).padStart(3, '0')}`;

            // Insert FIR
            const firResult = await client.query(
              `INSERT INTO firs (
                fir_number, station_id, filed_by, complainant_name, complainant_phone,
                complainant_address, incident_description, incident_location,
                transcription_text, document_content, ai_generated, status
              ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
              RETURNING *`,
              [
                firNumber,
                req.user.station_id,
                req.user.id,
                complainant_name || 'Not provided',
                complainant_phone,
                complainant_address,
                transcription,
                incident_location,
                transcription,
                firDocument,
                true,
                'filed'
              ]
            );

            return firResult.rows[0];
          });

          savedFir = result;
        } catch (dbError) {
          console.log('Failed to save FIR to database:', dbError.message);
        }
      }
      
      res.json({
        success: true,
        data: {
          fir: firDocument,
          firNumber: savedFir ? savedFir.fir_number : `FIR-${Date.now()}`,
          firId: savedFir ? savedFir.id : null,
          timestamp: new Date().toISOString(),
          saved: !!savedFir
        }
      });
  })
);

// Get all FIRs
router.get('/',
  authenticateToken,
  wrapAsync(async (req, res) => {
      const { status, station_id, page = 1, limit = 20 } = req.query;

      let whereConditions = [];
      let params = [];
      let paramCount = 1;

      if (status) {
        whereConditions.push(`f.status = $${paramCount++}`);
        params.push(status);
      }

      // Role-based filtering
      if (req.user.role === 'officer') {
        whereConditions.push(`f.station_id = $${paramCount++}`);
        params.push(req.user.station_id);
      } else if (station_id && (req.user.role === 'superadmin' || req.user.role === 'admin')) {
        whereConditions.push(`f.station_id = $${paramCount++}`);
        params.push(station_id);
      } else if (req.user.role !== 'superadmin' && req.user.role !== 'admin') {
        whereConditions.push(`f.station_id = $${paramCount++}`);
        params.push(req.user.station_id);
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      const offset = (page - 1) * limit;

      const firsResult = await query(
        `SELECT f.*,
                s.name as station_name,
                u.name as filed_by_name,
                c.case_number
         FROM firs f
         LEFT JOIN stations s ON f.station_id = s.id
         LEFT JOIN users u ON f.filed_by = u.id
         LEFT JOIN cases c ON f.case_id = c.id
         ${whereClause}
         ORDER BY f.created_at DESC
         LIMIT $${paramCount} OFFSET $${paramCount + 1}`,
        [...params, limit, offset]
      );

      const countResult = await query(
        `SELECT COUNT(*) as total FROM firs f ${whereClause}`,
        params
      );

      res.json({
        success: true,
        data: {
          firs: firsResult.rows,
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total: parseInt(countResult.rows[0].total),
            pages: Math.ceil(countResult.rows[0].total / limit)
          }
        }
      });
  })
);

// Get single FIR
router.get('/:id',
  authenticateToken,
  wrapAsync(async (req, res, next) => {
      const { id } = req.params;

      const firResult = await query(
        `SELECT f.*,
                s.name as station_name, s.code as station_code,
                u.name as filed_by_name, u.badge_number,
                c.case_number, c.title as case_title
         FROM firs f
         LEFT JOIN stations s ON f.station_id = s.id
         LEFT JOIN users u ON f.filed_by = u.id
         LEFT JOIN cases c ON f.case_id = c.id
         WHERE f.id = $1`,
        [id]
      );

      if (firResult.rows.length === 0) {
        return next(new AppError('FIR not found', 404));
      }

      res.json({
        success: true,
        data: { fir: firResult.rows[0] }
      });
  })
);

// Update FIR status
router.patch('/:id/status',
  authenticateToken,
  authorize('superadmin', 'admin', 'officer'),
  [
    body('status').isIn(['filed', 'assigned', 'investigating', 'resolved', 'closed']).withMessage('Invalid status'),
  ],
  validate,
  auditLog('fir_status_updated', 'fir'),
  wrapAsync(async (req, res, next) => {
      const { id } = req.params;
      const { status } = req.body;

      const result = await query(
        `UPDATE firs SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
        [status, id]
      );

      if (result.rows.length === 0) {
        return next(new AppError('FIR not found', 404));
      }

      res.json({
        success: true,
        message: 'FIR status updated successfully',
        data: { fir: result.rows[0] }
      });
  })
);

// Link FIR to case
router.post('/:id/link-case',
  authenticateToken,
  authorize('superadmin', 'admin', 'officer'),
  [
    body('case_id').isInt().withMessage('Valid case ID is required'),
  ],
  validate,
  auditLog('fir_linked_to_case', 'fir'),
  wrapAsync(async (req, res, next) => {
      const { id } = req.params;
      const { case_id } = req.body;

      // Check if case exists
      const caseResult = await query('SELECT * FROM cases WHERE id = $1', [case_id]);
      if (caseResult.rows.length === 0) {
        return next(new AppError('Case not found', 404));
      }

      const result = await query(
        `UPDATE firs SET case_id = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
        [case_id, id]
      );

      if (result.rows.length === 0) {
        return next(new AppError('FIR not found', 404));
      }

      // Log in case logs
      await query(
        `INSERT INTO case_logs (case_id, user_id, action, description)
         VALUES ($1, $2, $3, $4)`,
        [case_id, req.user.id, 'fir_linked', `FIR ${result.rows[0].fir_number} linked to case`]
      );

      res.json({
        success: true,
        message: 'FIR linked to case successfully',
        data: { fir: result.rows[0] }
      });
  })
);

export default router;
