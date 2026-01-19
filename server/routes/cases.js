import express from 'express';
import { body, query as queryValidator } from 'express-validator';
import { query, transaction } from '../config/database.js';
import { authenticateToken, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';
import { auditLog } from '../middleware/audit.js';
import { AppError, wrapAsync } from '../middleware/errorHandler.js';

const router = express.Router();

// Get all cases with filtering and pagination
router.get('/',
  authenticateToken,
  wrapAsync(async (req, res) => {
      const {
        status,
        priority,
        category,
        station_id,
        assigned_to,
        page = 1,
        limit = 20,
        search
      } = req.query;

      let whereConditions = [];
      let params = [];
      let paramCount = 1;

      // Build WHERE clause
      if (status) {
        whereConditions.push(`c.status = $${paramCount++}`);
        params.push(status);
      }
      if (priority) {
        whereConditions.push(`c.priority = $${paramCount++}`);
        params.push(priority);
      }
      if (category) {
        whereConditions.push(`c.category = $${paramCount++}`);
        params.push(category);
      }
      if (station_id) {
        whereConditions.push(`c.station_id = $${paramCount++}`);
        params.push(station_id);
      }
      if (assigned_to) {
        whereConditions.push(`ca.user_id = $${paramCount++}`);
        params.push(assigned_to);
      }
      if (search) {
        whereConditions.push(`(c.case_number ILIKE $${paramCount} OR c.title ILIKE $${paramCount} OR c.description ILIKE $${paramCount})`);
        params.push(`%${search}%`);
        paramCount++;
      }

      // Role-based filtering
      if (req.user.role === 'officer') {
        whereConditions.push(`ca.user_id = $${paramCount++}`);
        params.push(req.user.id);
      } else if (req.user.role !== 'superadmin' && req.user.role !== 'admin') {
        whereConditions.push(`c.station_id = $${paramCount++}`);
        params.push(req.user.station_id);
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      // Get total count
      const countResult = await query(
        `SELECT COUNT(DISTINCT c.id) as total
         FROM cases c
         LEFT JOIN case_assignments ca ON c.id = ca.case_id AND ca.is_active = TRUE
         ${whereClause}`,
        params
      );

      const total = parseInt(countResult.rows[0].total);
      const offset = (page - 1) * limit;

      // Get cases
      const casesResult = await query(
        `SELECT DISTINCT c.*,
                s.name as station_name,
                u.name as created_by_name,
                COALESCE(
                  json_agg(
                    DISTINCT jsonb_build_object(
                      'id', ca_user.id,
                      'name', ca_user.name,
                      'badge_number', ca_user.badge_number,
                      'role_in_case', ca.role_in_case
                    )
                  ) FILTER (WHERE ca_user.id IS NOT NULL),
                  '[]'
                ) as assigned_officers
         FROM cases c
         LEFT JOIN stations s ON c.station_id = s.id
         LEFT JOIN users u ON c.created_by = u.id
         LEFT JOIN case_assignments ca ON c.id = ca.case_id AND ca.is_active = TRUE
         LEFT JOIN users ca_user ON ca.user_id = ca_user.id
         ${whereClause}
         GROUP BY c.id, s.name, u.name
         ORDER BY c.created_at DESC
         LIMIT $${paramCount} OFFSET $${paramCount + 1}`,
        [...params, limit, offset]
      );

      res.json({
        success: true,
        data: {
          cases: casesResult.rows,
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            pages: Math.ceil(total / limit)
          }
        }
      });
  })
);

// Get single case by ID
router.get('/:id',
  authenticateToken,
  wrapAsync(async (req, res, next) => {
      const { id } = req.params;

      const caseResult = await query(
        `SELECT c.*,
                s.name as station_name, s.code as station_code,
                creator.name as created_by_name, creator.badge_number as created_by_badge,
                closer.name as closed_by_name,
                COALESCE(
                  json_agg(
                    DISTINCT jsonb_build_object(
                      'id', ca_user.id,
                      'name', ca_user.name,
                      'email', ca_user.email,
                      'badge_number', ca_user.badge_number,
                      'rank', ca_user.rank,
                      'role_in_case', ca.role_in_case,
                      'assigned_at', ca.assigned_at
                    )
                  ) FILTER (WHERE ca_user.id IS NOT NULL),
                  '[]'
                ) as assigned_officers,
                COALESCE(
                  json_agg(
                    DISTINCT jsonb_build_object(
                      'id', f.id,
                      'fir_number', f.fir_number,
                      'status', f.status,
                      'complainant_name', f.complainant_name
                    )
                  ) FILTER (WHERE f.id IS NOT NULL),
                  '[]'
                ) as firs,
                COALESCE(
                  json_agg(
                    DISTINCT jsonb_build_object(
                      'id', e.id,
                      'evidence_number', e.evidence_number,
                      'description', e.description,
                      'type', e.type,
                      'status', e.status
                    )
                  ) FILTER (WHERE e.id IS NOT NULL),
                  '[]'
                ) as evidence
         FROM cases c
         LEFT JOIN stations s ON c.station_id = s.id
         LEFT JOIN users creator ON c.created_by = creator.id
         LEFT JOIN users closer ON c.closed_by = closer.id
         LEFT JOIN case_assignments ca ON c.id = ca.case_id AND ca.is_active = TRUE
         LEFT JOIN users ca_user ON ca.user_id = ca_user.id
         LEFT JOIN firs f ON c.id = f.case_id
         LEFT JOIN evidence e ON c.id = e.case_id
         WHERE c.id = $1
         GROUP BY c.id, s.name, s.code, creator.name, creator.badge_number, closer.name`,
        [id]
      );

      if (caseResult.rows.length === 0) {
        return next(new AppError('Case not found', 404));
      }

      // Get case logs
      const logsResult = await query(
        `SELECT cl.*, u.name as user_name, u.badge_number
         FROM case_logs cl
         LEFT JOIN users u ON cl.user_id = u.id
         WHERE cl.case_id = $1
         ORDER BY cl.created_at DESC
         LIMIT 50`,
        [id]
      );

      const caseData = {
        ...caseResult.rows[0],
        logs: logsResult.rows
      };

      res.json({
        success: true,
        data: { case: caseData }
      });
  })
);

// Create new case
router.post('/',
  authenticateToken,
  authorize('superadmin', 'admin', 'officer'),
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').optional().trim(),
    body('priority').optional().isIn(['low', 'medium', 'high', 'critical']),
    body('category').optional().trim(),
    body('incident_date').optional().isISO8601(),
    body('incident_location').optional().trim(),
  ],
  validate,
  auditLog('case_created', 'case'),
  wrapAsync(async (req, res) => {
      const {
        title,
        description,
        priority = 'medium',
        category,
        incident_date,
        incident_location
      } = req.body;

      const result = await transaction(async (client) => {
        // Generate case number
        const year = new Date().getFullYear();
        const countResult = await client.query(
          `SELECT COUNT(*) as count FROM cases WHERE EXTRACT(YEAR FROM created_at) = $1`,
          [year]
        );
        const caseNumber = `CASE-${year}-${String(parseInt(countResult.rows[0].count) + 1).padStart(3, '0')}`;

        // Create case
        const caseResult = await client.query(
          `INSERT INTO cases (case_number, title, description, priority, category, station_id, created_by, incident_date, incident_location)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
           RETURNING *`,
          [caseNumber, title, description, priority, category, req.user.station_id, req.user.id, incident_date || null, incident_location]
        );

        const newCase = caseResult.rows[0];

        // Auto-assign creator as investigating officer
        await client.query(
          `INSERT INTO case_assignments (case_id, user_id, assigned_by, role_in_case)
           VALUES ($1, $2, $3, $4)`,
          [newCase.id, req.user.id, req.user.id, 'investigating_officer']
        );

        // Log case creation
        await client.query(
          `INSERT INTO case_logs (case_id, user_id, action, description)
           VALUES ($1, $2, $3, $4)`,
          [newCase.id, req.user.id, 'case_created', 'Case created and assigned']
        );

        // Create notification for assigned officer
        await client.query(
          `INSERT INTO notifications (user_id, title, message, type, related_entity_type, related_entity_id)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [req.user.id, 'New Case Assigned', `You have been assigned to ${caseNumber}: ${title}`, 'info', 'case', newCase.id]
        );

        return newCase;
      });

      res.status(201).json({
        success: true,
        message: 'Case created successfully',
        data: { case: result }
      });
  })
);

// Update case
router.put('/:id',
  authenticateToken,
  authorize('superadmin', 'admin', 'officer'),
  [
    body('title').optional().trim().notEmpty(),
    body('description').optional().trim(),
    body('status').optional().isIn(['open', 'investigating', 'closed', 'archived']),
    body('priority').optional().isIn(['low', 'medium', 'high', 'critical']),
  ],
  validate,
  auditLog('case_updated', 'case'),
  wrapAsync(async (req, res, next) => {
      const { id } = req.params;
      const updates = req.body;

      // Get current case
      const currentCase = await query('SELECT * FROM cases WHERE id = $1', [id]);
      if (currentCase.rows.length === 0) {
        return next(new AppError('Case not found', 404));
      }

      const result = await transaction(async (client) => {
        // Build update query
        const fields = [];
        const values = [];
        let paramCount = 1;

        Object.keys(updates).forEach(key => {
          if (['title', 'description', 'status', 'priority', 'category', 'incident_date', 'incident_location'].includes(key)) {
            fields.push(`${key} = $${paramCount++}`);
            values.push(updates[key]);
          }
        });

        if (fields.length === 0) {
          return currentCase.rows[0];
        }

        fields.push(`updated_at = NOW()`);
        values.push(id);

        // Update case
        const updateResult = await client.query(
          `UPDATE cases SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`,
          values
        );

        // Log changes
        for (const key of Object.keys(updates)) {
          if (currentCase.rows[0][key] !== updates[key]) {
            await client.query(
              `INSERT INTO case_logs (case_id, user_id, action, description, old_value, new_value)
               VALUES ($1, $2, $3, $4, $5, $6)`,
              [id, req.user.id, `${key}_updated`, `${key} changed`, String(currentCase.rows[0][key]), String(updates[key])]
            );
          }
        }

        // If status changed to closed, update closed_at and closed_by
        if (updates.status === 'closed' && currentCase.rows[0].status !== 'closed') {
          await client.query(
            `UPDATE cases SET closed_at = NOW(), closed_by = $1 WHERE id = $2`,
            [req.user.id, id]
          );
        }

        return updateResult.rows[0];
      });

      res.json({
        success: true,
        message: 'Case updated successfully',
        data: { case: result }
      });
  })
);

// Assign officer to case
router.post('/:id/assign',
  authenticateToken,
  authorize('superadmin', 'admin', 'officer'),
  [
    body('user_id').isInt().withMessage('Valid user ID is required'),
    body('role_in_case').optional().trim(),
  ],
  validate,
  auditLog('officer_assigned', 'case'),
  wrapAsync(async (req, res, next) => {
      const { id } = req.params;
      const { user_id, role_in_case = 'assisting_officer' } = req.body;

      // Check if case exists
      const caseResult = await query('SELECT * FROM cases WHERE id = $1', [id]);
      if (caseResult.rows.length === 0) {
        return next(new AppError('Case not found', 404));
      }

      // Check if user exists and is an officer
      const userResult = await query(
        'SELECT * FROM users WHERE id = $1 AND role IN ($2, $3, $4)',
        [user_id, 'officer', 'admin', 'superadmin']
      );
      if (userResult.rows.length === 0) {
        return next(new AppError('Officer not found', 404));
      }

      const result = await transaction(async (client) => {
        // Check if already assigned
        const existingAssignment = await client.query(
          'SELECT * FROM case_assignments WHERE case_id = $1 AND user_id = $2',
          [id, user_id]
        );

        if (existingAssignment.rows.length > 0) {
          // Reactivate if inactive
          await client.query(
            'UPDATE case_assignments SET is_active = TRUE WHERE case_id = $1 AND user_id = $2',
            [id, user_id]
          );
        } else {
          // Create new assignment
          await client.query(
            `INSERT INTO case_assignments (case_id, user_id, assigned_by, role_in_case)
             VALUES ($1, $2, $3, $4)`,
            [id, user_id, req.user.id, role_in_case]
          );
        }

        // Log assignment
        await client.query(
          `INSERT INTO case_logs (case_id, user_id, action, description)
           VALUES ($1, $2, $3, $4)`,
          [id, req.user.id, 'officer_assigned', `Officer ${userResult.rows[0].name} assigned as ${role_in_case}`]
        );

        // Create notification
        await client.query(
          `INSERT INTO notifications (user_id, title, message, type, related_entity_type, related_entity_id)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [user_id, 'New Case Assignment', `You have been assigned to ${caseResult.rows[0].case_number}: ${caseResult.rows[0].title}`, 'info', 'case', id]
        );

        return { case_id: id, user_id, role_in_case };
      });

      res.json({
        success: true,
        message: 'Officer assigned successfully',
        data: { assignment: result }
      });
  })
);

// Get case statistics (dashboard)
router.get('/stats/dashboard',
  authenticateToken,
  wrapAsync(async (req, res) => {
      const { station_id, date_from, date_to } = req.query;

      let stationFilter = '';
      let params = [];
      
      if (req.user.role === 'officer') {
        // Officers see only their assigned cases
        stationFilter = 'AND ca.user_id = $1';
        params.push(req.user.id);
      } else if (req.user.role !== 'superadmin' && req.user.role !== 'admin') {
        stationFilter = 'AND c.station_id = $1';
        params.push(req.user.station_id);
      } else if (station_id) {
        stationFilter = 'AND c.station_id = $1';
        params.push(station_id);
      }

      // Total cases
      const totalResult = await query(
        `SELECT COUNT(DISTINCT c.id) as total FROM cases c
         LEFT JOIN case_assignments ca ON c.id = ca.case_id
         WHERE 1=1 ${stationFilter}`,
        params
      );

      // Cases by status
      const statusResult = await query(
        `SELECT c.status, COUNT(DISTINCT c.id) as count FROM cases c
         LEFT JOIN case_assignments ca ON c.id = ca.case_id
         WHERE 1=1 ${stationFilter}
         GROUP BY c.status`,
        params
      );

      // Cases by priority
      const priorityResult = await query(
        `SELECT c.priority, COUNT(DISTINCT c.id) as count FROM cases c
         LEFT JOIN case_assignments ca ON c.id = ca.case_id
         WHERE 1=1 ${stationFilter}
         GROUP BY c.priority`,
        params
      );

      // Recent cases
      const recentResult = await query(
        `SELECT DISTINCT c.case_number, c.title, c.status, c.priority, c.created_at
         FROM cases c
         LEFT JOIN case_assignments ca ON c.id = ca.case_id
         WHERE 1=1 ${stationFilter}
         ORDER BY c.created_at DESC
         LIMIT 10`,
        params
      );

      res.json({
        success: true,
        data: {
          total: parseInt(totalResult.rows[0].total),
          by_status: statusResult.rows,
          by_priority: priorityResult.rows,
          recent_cases: recentResult.rows
        }
      });
  })
);

export default router;
