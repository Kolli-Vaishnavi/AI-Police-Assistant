# Production Deployment Guide - Police AI Assistant v2.0

Complete guide for deploying the Police AI Assistant to production environments.

## Table of Contents
1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Environment Setup](#environment-setup)
3. [Database Configuration](#database-configuration)
4. [Application Deployment](#application-deployment)
5. [Security Hardening](#security-hardening)
6. [Monitoring & Logging](#monitoring--logging)
7. [Backup & Recovery](#backup--recovery)
8. [Scaling Considerations](#scaling-considerations)

---

## Pre-Deployment Checklist

### Security
- [ ] All default passwords changed
- [ ] Strong JWT secrets generated
- [ ] SSL/TLS certificates obtained
- [ ] Firewall rules configured
- [ ] Security audit completed
- [ ] Penetration testing done

### Configuration
- [ ] Production environment variables set
- [ ] Database credentials secured
- [ ] API keys rotated
- [ ] CORS whitelist configured
- [ ] Rate limits adjusted
- [ ] Error logging configured

### Testing
- [ ] All features tested
- [ ] Load testing completed
- [ ] Security testing done
- [ ] Backup/restore tested
- [ ] Failover tested
- [ ] Monitoring verified

### Documentation
- [ ] Deployment runbook created
- [ ] Incident response plan ready
- [ ] User documentation updated
- [ ] API documentation published
- [ ] Training materials prepared

---

## Environment Setup

### Server Requirements

#### Minimum Specifications
- **CPU**: 2 cores
- **RAM**: 4 GB
- **Storage**: 50 GB SSD
- **OS**: Ubuntu 20.04 LTS or later
- **Network**: 100 Mbps

#### Recommended Specifications
- **CPU**: 4+ cores
- **RAM**: 8+ GB
- **Storage**: 100+ GB SSD
- **OS**: Ubuntu 22.04 LTS
- **Network**: 1 Gbps

### Software Requirements
- Node.js 18 LTS or later
- PostgreSQL 14 or later
- Nginx 1.18 or later
- PM2 for process management
- Certbot for SSL certificates

### Installation

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18 LTS
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PostgreSQL 14
sudo sh -c 'echo "deb http://apt.postgresql.org/pub/repos/apt $(lsb_release -cs)-pgdg main" > /etc/apt/sources.list.d/pgdg.list'
wget --quiet -O - https://www.postgresql.org/media/keys/ACCC4CF8.asc | sudo apt-key add -
sudo apt update
sudo apt install -y postgresql-14

# Install Nginx
sudo apt install -y nginx

# Install PM2
sudo npm install -g pm2

# Install Certbot
sudo apt install -y certbot python3-certbot-nginx
```

---

## Database Configuration

### PostgreSQL Setup

#### 1. Create Database User

```bash
sudo -u postgres psql

CREATE USER police_user WITH PASSWORD 'strong_password_here';
CREATE DATABASE police_ai_db OWNER police_user;
GRANT ALL PRIVILEGES ON DATABASE police_ai_db TO police_user;
\q
```

#### 2. Configure PostgreSQL

Edit `/etc/postgresql/14/main/postgresql.conf`:

```conf
# Connection Settings
listen_addresses = 'localhost'
max_connections = 100
shared_buffers = 256MB
effective_cache_size = 1GB
maintenance_work_mem = 64MB
checkpoint_completion_target = 0.9
wal_buffers = 16MB
default_statistics_target = 100
random_page_cost = 1.1
effective_io_concurrency = 200
work_mem = 2621kB
min_wal_size = 1GB
max_wal_size = 4GB

# Logging
logging_collector = on
log_directory = 'log'
log_filename = 'postgresql-%Y-%m-%d_%H%M%S.log'
log_rotation_age = 1d
log_rotation_size = 100MB
log_line_prefix = '%t [%p]: [%l-1] user=%u,db=%d,app=%a,client=%h '
log_checkpoints = on
log_connections = on
log_disconnections = on
log_duration = off
log_lock_waits = on
log_statement = 'ddl'
log_temp_files = 0
```

Edit `/etc/postgresql/14/main/pg_hba.conf`:

```conf
# TYPE  DATABASE        USER            ADDRESS                 METHOD
local   all             postgres                                peer
local   all             all                                     peer
host    all             all             127.0.0.1/32            scram-sha-256
host    all             all             ::1/128                 scram-sha-256
```

#### 3. Restart PostgreSQL

```bash
sudo systemctl restart postgresql
sudo systemctl enable postgresql
```

#### 4. Apply Schema

```bash
psql -U police_user -d police_ai_db -f database/schema.sql
psql -U police_user -d police_ai_db -f database/seed.sql
```

---

## Application Deployment

### 1. Clone Repository

```bash
cd /var/www
sudo git clone <repository-url> police-ai-assistant
cd police-ai-assistant
sudo chown -R $USER:$USER /var/www/police-ai-assistant
```

### 2. Install Dependencies

```bash
npm run install-all
```

### 3. Configure Environment

Create `/var/www/police-ai-assistant/.env`:

```env
# Environment
NODE_ENV=production

# Server
PORT=3001
FRONTEND_URL=https://your-domain.com

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=police_ai_db
DB_USER=police_user
DB_PASSWORD=your_strong_password_here

# JWT Configuration
JWT_SECRET=your_jwt_secret_here_use_openssl_rand_base64_32
JWT_EXPIRES_IN=24h
JWT_REFRESH_SECRET=your_refresh_secret_here_use_openssl_rand_base64_32
JWT_REFRESH_EXPIRES_IN=7d

# Security
BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# AI Service
GEMINI_API_KEY=your_production_gemini_api_key
```

Generate secrets:
```bash
openssl rand -base64 32  # For JWT_SECRET
openssl rand -base64 32  # For JWT_REFRESH_SECRET
```

### 4. Build Frontend

```bash
cd client
npm run build
cd ..
```

### 5. Configure PM2

Create `ecosystem.config.js`:

```javascript
module.exports = {
  apps: [{
    name: 'police-ai-api',
    script: './server/index.js',
    instances: 2,
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3001
    },
    error_file: './logs/api-error.log',
    out_file: './logs/api-out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    merge_logs: true,
    max_memory_restart: '500M',
    autorestart: true,
    watch: false,
    max_restarts: 10,
    min_uptime: '10s'
  }]
};
```

### 6. Start Application

```bash
# Create logs directory
mkdir -p logs

# Start with PM2
pm2 start ecosystem.config.js

# Save PM2 configuration
pm2 save

# Setup PM2 to start on boot
pm2 startup
# Run the command it outputs
```

### 7. Configure Nginx

Create `/etc/nginx/sites-available/police-ai-assistant`:

```nginx
# Rate limiting
limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;
limit_req_zone $binary_remote_addr zone=login_limit:10m rate=5r/m;

# Upstream backend
upstream api_backend {
    least_conn;
    server 127.0.0.1:3001 max_fails=3 fail_timeout=30s;
}

# HTTP to HTTPS redirect
server {
    listen 80;
    listen [::]:80;
    server_name your-domain.com www.your-domain.com;
    
    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }
    
    location / {
        return 301 https://$server_name$request_uri;
    }
}

# HTTPS server
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name your-domain.com www.your-domain.com;

    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # Security Headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # Logging
    access_log /var/log/nginx/police-ai-access.log;
    error_log /var/log/nginx/police-ai-error.log;

    # Frontend (React build)
    root /var/www/police-ai-assistant/client/dist;
    index index.html;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/json;

    # Frontend routes
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API routes
    location /api/ {
        limit_req zone=api_limit burst=20 nodelay;
        
        proxy_pass http://api_backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # Login endpoint - stricter rate limit
    location /api/auth/login {
        limit_req zone=login_limit burst=3 nodelay;
        
        proxy_pass http://api_backend;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Health check
    location /health {
        proxy_pass http://api_backend;
        access_log off;
    }

    # Uploads
    location /uploads/ {
        alias /var/www/police-ai-assistant/uploads/;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    # Deny access to sensitive files
    location ~ /\. {
        deny all;
    }

    location ~ /\.env {
        deny all;
    }
}
```

Enable site:
```bash
sudo ln -s /etc/nginx/sites-available/police-ai-assistant /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
sudo systemctl enable nginx
```

### 8. Obtain SSL Certificate

```bash
sudo certbot --nginx -d your-domain.com -d www.your-domain.com
```

---

## Security Hardening

### 1. Firewall Configuration

```bash
# Install UFW
sudo apt install -y ufw

# Default policies
sudo ufw default deny incoming
sudo ufw default allow outgoing

# Allow SSH
sudo ufw allow 22/tcp

# Allow HTTP/HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Enable firewall
sudo ufw enable
```

### 2. Fail2Ban Setup

```bash
# Install Fail2Ban
sudo apt install -y fail2ban

# Create jail configuration
sudo nano /etc/fail2ban/jail.local
```

Add:
```ini
[DEFAULT]
bantime = 3600
findtime = 600
maxretry = 5

[sshd]
enabled = true

[nginx-http-auth]
enabled = true

[nginx-limit-req]
enabled = true
filter = nginx-limit-req
logpath = /var/log/nginx/police-ai-error.log
```

Start Fail2Ban:
```bash
sudo systemctl start fail2ban
sudo systemctl enable fail2ban
```

### 3. Secure PostgreSQL

```bash
# Disable remote connections (if not needed)
sudo nano /etc/postgresql/14/main/postgresql.conf
# Set: listen_addresses = 'localhost'

# Restart PostgreSQL
sudo systemctl restart postgresql
```

### 4. File Permissions

```bash
# Set proper ownership
sudo chown -R www-data:www-data /var/www/police-ai-assistant/uploads
sudo chown -R $USER:$USER /var/www/police-ai-assistant

# Secure .env file
chmod 600 /var/www/police-ai-assistant/.env

# Secure logs
chmod 755 /var/www/police-ai-assistant/logs
```

---

## Monitoring & Logging

### 1. PM2 Monitoring

```bash
# View logs
pm2 logs

# Monitor processes
pm2 monit

# View status
pm2 status

# Web dashboard
pm2 install pm2-server-monit
```

### 2. Log Rotation

Create `/etc/logrotate.d/police-ai-assistant`:

```
/var/www/police-ai-assistant/logs/*.log {
    daily
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 www-data www-data
    sharedscripts
    postrotate
        pm2 reloadLogs
    endscript
}
```

### 3. Database Monitoring

```sql
-- Create monitoring user
CREATE USER monitor WITH PASSWORD 'monitor_password';
GRANT pg_monitor TO monitor;

-- Useful monitoring queries
-- Active connections
SELECT count(*) FROM pg_stat_activity;

-- Long running queries
SELECT pid, now() - pg_stat_activity.query_start AS duration, query 
FROM pg_stat_activity 
WHERE state = 'active' AND now() - pg_stat_activity.query_start > interval '5 minutes';

-- Database size
SELECT pg_size_pretty(pg_database_size('police_ai_db'));
```

### 4. Application Monitoring

Consider integrating:
- **Sentry** for error tracking
- **Grafana** for metrics visualization
- **Prometheus** for metrics collection
- **ELK Stack** for log aggregation

---

## Backup & Recovery

### 1. Database Backup

Create `/usr/local/bin/backup-police-db.sh`:

```bash
#!/bin/bash

BACKUP_DIR="/var/backups/police-ai-db"
DATE=$(date +%Y%m%d_%H%M%S)
DB_NAME="police_ai_db"
DB_USER="police_user"

# Create backup directory
mkdir -p $BACKUP_DIR

# Backup database
pg_dump -U $DB_USER -F c -b -v -f "$BACKUP_DIR/backup_$DATE.dump" $DB_NAME

# Compress old backups
find $BACKUP_DIR -name "*.dump" -mtime +1 -exec gzip {} \;

# Delete backups older than 30 days
find $BACKUP_DIR -name "*.dump.gz" -mtime +30 -delete

echo "Backup completed: backup_$DATE.dump"
```

Make executable and schedule:
```bash
sudo chmod +x /usr/local/bin/backup-police-db.sh

# Add to crontab (daily at 2 AM)
sudo crontab -e
# Add: 0 2 * * * /usr/local/bin/backup-police-db.sh
```

### 2. Application Backup

```bash
# Backup uploads directory
tar -czf /var/backups/police-ai-uploads-$(date +%Y%m%d).tar.gz /var/www/police-ai-assistant/uploads

# Backup configuration
cp /var/www/police-ai-assistant/.env /var/backups/police-ai-env-$(date +%Y%m%d).backup
```

### 3. Recovery Procedure

```bash
# Restore database
pg_restore -U police_user -d police_ai_db -c /var/backups/police-ai-db/backup_YYYYMMDD_HHMMSS.dump

# Restore uploads
tar -xzf /var/backups/police-ai-uploads-YYYYMMDD.tar.gz -C /

# Restart application
pm2 restart all
```

---

## Scaling Considerations

### Horizontal Scaling

#### Load Balancer Setup (Nginx)

```nginx
upstream api_cluster {
    least_conn;
    server 10.0.1.10:3001 max_fails=3 fail_timeout=30s;
    server 10.0.1.11:3001 max_fails=3 fail_timeout=30s;
    server 10.0.1.12:3001 max_fails=3 fail_timeout=30s;
}
```

#### Database Replication

Set up PostgreSQL streaming replication:
- Primary server for writes
- Read replicas for queries
- Connection pooling with PgBouncer

### Vertical Scaling

- Increase server resources (CPU, RAM)
- Optimize database queries
- Add Redis for caching
- Use CDN for static assets

### Performance Optimization

```javascript
// Add Redis caching
import Redis from 'redis';
const redis = Redis.createClient();

// Cache frequently accessed data
app.get('/api/cases/stats/dashboard', async (req, res) => {
  const cacheKey = `dashboard:${req.user.id}`;
  const cached = await redis.get(cacheKey);
  
  if (cached) {
    return res.json(JSON.parse(cached));
  }
  
  // Fetch from database
  const stats = await getDashboardStats(req.user);
  
  // Cache for 5 minutes
  await redis.setex(cacheKey, 300, JSON.stringify(stats));
  
  res.json(stats);
});
```

---

## Maintenance

### Regular Tasks

**Daily:**
- Check application logs
- Monitor disk space
- Review failed login attempts

**Weekly:**
- Review audit logs
- Check backup integrity
- Update dependencies (security patches)

**Monthly:**
- Full security audit
- Performance review
- Database optimization
- SSL certificate renewal check

### Update Procedure

```bash
# 1. Backup everything
/usr/local/bin/backup-police-db.sh

# 2. Pull latest code
cd /var/www/police-ai-assistant
git pull origin main

# 3. Install dependencies
npm install
cd client && npm install && cd ..

# 4. Run migrations (if any)
psql -U police_user -d police_ai_db -f database/migrations/YYYYMMDD_migration.sql

# 5. Build frontend
cd client && npm run build && cd ..

# 6. Restart application
pm2 restart all

# 7. Verify
curl https://your-domain.com/health
```

---

## Troubleshooting

### Application Won't Start

```bash
# Check logs
pm2 logs

# Check environment
cat .env

# Check database connection
psql -U police_user -d police_ai_db -c "SELECT 1"

# Restart
pm2 restart all
```

### High CPU Usage

```bash
# Check processes
pm2 monit

# Check database
psql -U police_user -d police_ai_db
SELECT * FROM pg_stat_activity WHERE state = 'active';

# Check slow queries
SELECT * FROM pg_stat_statements ORDER BY total_time DESC LIMIT 10;
```

### Database Connection Issues

```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Check connections
psql -U police_user -d police_ai_db -c "SELECT count(*) FROM pg_stat_activity;"

# Restart PostgreSQL
sudo systemctl restart postgresql
```

---

## Support

For production issues:
1. Check application logs: `pm2 logs`
2. Check Nginx logs: `/var/log/nginx/police-ai-error.log`
3. Check database logs: `/var/log/postgresql/postgresql-14-main.log`
4. Review audit logs in database
5. Contact support team

---

**Document Version**: 1.0  
**Last Updated**: January 2024  
**Maintained By**: DevOps Team
