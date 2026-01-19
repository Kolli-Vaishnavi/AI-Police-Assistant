import { query } from '../config/database.js';

// Audit log middleware
export const auditLog = (action, entityType = null) => {
  return async (req, res, next) => {
    // Store original send function
    const originalSend = res.send;
    
    // Override send function to log after response
    res.send = function (data) {
      // Log the action
      logAudit(req, action, entityType, data).catch(err => {
        console.error('Audit log error:', err);
      });
      
      // Call original send
      originalSend.call(this, data);
    };
    
    next();
  };
};

// Log audit entry
async function logAudit(req, action, entityType, responseData) {
  try {
    const userId = req.user ? req.user.id : null;
    const ipAddress = req.ip || req.connection.remoteAddress;
    const userAgent = req.get('user-agent');
    
    let entityId = null;
    let details = {};
    let severity = 'info';

    // Extract entity ID from response if available
    if (responseData && typeof responseData === 'string') {
      try {
        const parsed = JSON.parse(responseData);
        entityId = parsed.id || parsed.case_id || parsed.fir_id || null;
        details = { method: req.method, path: req.path };
      } catch (e) {
        // Not JSON, ignore
      }
    }

    // Determine severity based on action
    if (action.includes('delete') || action.includes('arrest') || action.includes('close')) {
      severity = 'warning';
    }
    if (action.includes('failed') || action.includes('unauthorized')) {
      severity = 'critical';
    }

    await query(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, ip_address, user_agent, details, severity)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [userId, action, entityType, entityId, ipAddress, userAgent, JSON.stringify(details), severity]
    );
  } catch (error) {
    // Silently fail if database is not available - audit logging is optional
  }
}

// Log failed login attempts
export const logFailedLogin = async (email, ipAddress, userAgent) => {
  try {
    await query(
      `INSERT INTO audit_logs (action, entity_type, ip_address, user_agent, details, severity)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        'login_failed',
        'user',
        ipAddress,
        userAgent,
        JSON.stringify({ email }),
        'warning'
      ]
    );
  } catch (error) {
    // Silently fail if database is not available
  }
};

// Log successful login
export const logSuccessfulLogin = async (userId, ipAddress, userAgent) => {
  try {
    await query(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, ip_address, user_agent, severity)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [userId, 'login_success', 'user', userId, ipAddress, userAgent, 'info']
    );
  } catch (error) {
    // Silently fail if database is not available
  }
};
