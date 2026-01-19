-- Police AI Assistant Database Schema
-- PostgreSQL compatible schema

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- CORE TABLES
-- ============================================

-- Stations
CREATE TABLE stations (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50) UNIQUE NOT NULL,
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    phone VARCHAR(20),
    email VARCHAR(255),
    jurisdiction_area TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Users (Officers, Admins, Dispatchers)
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('superadmin', 'admin', 'officer', 'dispatcher', 'public')),
    station_id INTEGER REFERENCES stations(id) ON DELETE SET NULL,
    badge_number VARCHAR(50) UNIQUE,
    rank VARCHAR(100),
    phone VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP,
    password_reset_token VARCHAR(255),
    password_reset_expires TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sessions (for JWT alternative or server-side sessions)
CREATE TABLE sessions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(500) UNIQUE NOT NULL,
    refresh_token VARCHAR(500),
    ip_address VARCHAR(50),
    user_agent TEXT,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- CASE MANAGEMENT
-- ============================================

-- Cases
CREATE TABLE cases (
    id SERIAL PRIMARY KEY,
    case_number VARCHAR(100) UNIQUE NOT NULL,
    title VARCHAR(500) NOT NULL,
    description TEXT,
    status VARCHAR(50) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'investigating', 'closed', 'archived')),
    priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
    category VARCHAR(100),
    station_id INTEGER REFERENCES stations(id),
    created_by INTEGER REFERENCES users(id),
    closed_by INTEGER REFERENCES users(id),
    incident_date TIMESTAMP,
    incident_location TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    closed_at TIMESTAMP
);

-- Case Assignments (many-to-many: cases to officers)
CREATE TABLE case_assignments (
    id SERIAL PRIMARY KEY,
    case_id INTEGER NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    assigned_by INTEGER REFERENCES users(id),
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    role_in_case VARCHAR(100) DEFAULT 'investigating_officer',
    is_active BOOLEAN DEFAULT TRUE,
    UNIQUE(case_id, user_id)
);

-- Case Activity Logs
CREATE TABLE case_logs (
    id SERIAL PRIMARY KEY,
    case_id INTEGER NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    description TEXT,
    old_value TEXT,
    new_value TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- FIRs (First Information Reports)
-- ============================================

CREATE TABLE firs (
    id SERIAL PRIMARY KEY,
    fir_number VARCHAR(100) UNIQUE NOT NULL,
    case_id INTEGER REFERENCES cases(id) ON DELETE SET NULL,
    station_id INTEGER REFERENCES stations(id),
    filed_by INTEGER REFERENCES users(id),
    complainant_name VARCHAR(255) NOT NULL,
    complainant_phone VARCHAR(20),
    complainant_address TEXT,
    incident_description TEXT NOT NULL,
    incident_date TIMESTAMP,
    incident_location TEXT,
    status VARCHAR(50) DEFAULT 'filed' CHECK (status IN ('filed', 'assigned', 'investigating', 'resolved', 'closed')),
    sections_applied TEXT,
    ai_generated BOOLEAN DEFAULT FALSE,
    transcription_text TEXT,
    document_content TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- FIR Attachments
CREATE TABLE fir_attachments (
    id SERIAL PRIMARY KEY,
    fir_id INTEGER NOT NULL REFERENCES firs(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_type VARCHAR(100),
    file_size INTEGER,
    uploaded_by INTEGER REFERENCES users(id),
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- PERSONS (Suspects, Victims, Witnesses)
-- ============================================

CREATE TABLE persons (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    alias VARCHAR(255),
    age INTEGER,
    gender VARCHAR(20),
    phone VARCHAR(20),
    address TEXT,
    identification_marks TEXT,
    photo_url VARCHAR(500),
    is_sensitive BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Person Roles in Cases
CREATE TABLE person_roles (
    id SERIAL PRIMARY KEY,
    person_id INTEGER NOT NULL REFERENCES persons(id) ON DELETE CASCADE,
    case_id INTEGER NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
    role VARCHAR(50) NOT NULL CHECK (role IN ('suspect', 'victim', 'witness', 'accused', 'informant')),
    notes TEXT,
    added_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- ARRESTS & CHARGES
-- ============================================

CREATE TABLE arrests (
    id SERIAL PRIMARY KEY,
    arrest_number VARCHAR(100) UNIQUE NOT NULL,
    person_id INTEGER NOT NULL REFERENCES persons(id),
    case_id INTEGER REFERENCES cases(id),
    arrested_by INTEGER REFERENCES users(id),
    arrest_date TIMESTAMP NOT NULL,
    arrest_location TEXT,
    custody_status VARCHAR(50) DEFAULT 'in_custody' CHECK (custody_status IN ('in_custody', 'released', 'bailed', 'transferred')),
    release_date TIMESTAMP,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE charges (
    id SERIAL PRIMARY KEY,
    arrest_id INTEGER NOT NULL REFERENCES arrests(id) ON DELETE CASCADE,
    section VARCHAR(100) NOT NULL,
    description TEXT,
    charge_type VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- EVIDENCE & CHAIN OF CUSTODY
-- ============================================

CREATE TABLE evidence (
    id SERIAL PRIMARY KEY,
    evidence_number VARCHAR(100) UNIQUE NOT NULL,
    case_id INTEGER NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
    description TEXT NOT NULL,
    type VARCHAR(100),
    location VARCHAR(255),
    status VARCHAR(50) DEFAULT 'stored' CHECK (status IN ('stored', 'in_transit', 'released', 'destroyed')),
    collected_by INTEGER REFERENCES users(id),
    collected_date TIMESTAMP,
    storage_location VARCHAR(255),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE evidence_logs (
    id SERIAL PRIMARY KEY,
    evidence_id INTEGER NOT NULL REFERENCES evidence(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    from_location VARCHAR(255),
    to_location VARCHAR(255),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- DISPATCH & PATROL
-- ============================================

CREATE TABLE vehicles (
    id SERIAL PRIMARY KEY,
    vehicle_number VARCHAR(50) UNIQUE NOT NULL,
    vehicle_type VARCHAR(100),
    model VARCHAR(100),
    station_id INTEGER REFERENCES stations(id),
    status VARCHAR(50) DEFAULT 'available' CHECK (status IN ('available', 'in_use', 'maintenance', 'retired')),
    last_service_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE units (
    id SERIAL PRIMARY KEY,
    unit_name VARCHAR(100) NOT NULL,
    unit_type VARCHAR(100),
    station_id INTEGER REFERENCES stations(id),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE dispatches (
    id SERIAL PRIMARY KEY,
    dispatch_number VARCHAR(100) UNIQUE NOT NULL,
    incident_type VARCHAR(100) NOT NULL,
    incident_description TEXT,
    incident_location TEXT NOT NULL,
    priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'emergency')),
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'dispatched', 'en_route', 'on_scene', 'resolved', 'cancelled')),
    assigned_unit_id INTEGER REFERENCES units(id),
    assigned_vehicle_id INTEGER REFERENCES vehicles(id),
    assigned_officer_id INTEGER REFERENCES users(id),
    dispatcher_id INTEGER REFERENCES users(id),
    dispatch_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    arrival_time TIMESTAMP,
    resolution_time TIMESTAMP,
    response_time_minutes INTEGER,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- NOTIFICATIONS & ALERTS
-- ============================================

CREATE TABLE notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) DEFAULT 'info' CHECK (type IN ('info', 'warning', 'alert', 'success')),
    related_entity_type VARCHAR(50),
    related_entity_id INTEGER,
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- AUDIT LOGS
-- ============================================

CREATE TABLE audit_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100),
    entity_id INTEGER,
    ip_address VARCHAR(50),
    user_agent TEXT,
    details JSONB,
    severity VARCHAR(20) DEFAULT 'info' CHECK (severity IN ('info', 'warning', 'critical')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- OFFICER MANAGEMENT
-- ============================================

CREATE TABLE officer_availability (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    shift VARCHAR(50) CHECK (shift IN ('morning', 'evening', 'night', 'off')),
    status VARCHAR(50) DEFAULT 'on_duty' CHECK (status IN ('on_duty', 'off_duty', 'leave', 'sick', 'training')),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, date, shift)
);

-- ============================================
-- VEHICLE REGISTRY (for number plate lookups)
-- ============================================

CREATE TABLE vehicle_registry (
    id SERIAL PRIMARY KEY,
    number_plate VARCHAR(50) UNIQUE NOT NULL,
    owner_name VARCHAR(255),
    owner_phone VARCHAR(20),
    owner_address TEXT,
    vehicle_make VARCHAR(100),
    vehicle_model VARCHAR(100),
    vehicle_color VARCHAR(50),
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'stolen', 'impounded', 'scrapped')),
    registration_date DATE,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_station ON users(station_id);
CREATE INDEX idx_sessions_token ON sessions(token);
CREATE INDEX idx_sessions_user ON sessions(user_id);
CREATE INDEX idx_cases_number ON cases(case_number);
CREATE INDEX idx_cases_status ON cases(status);
CREATE INDEX idx_cases_station ON cases(station_id);
CREATE INDEX idx_cases_created ON cases(created_at);
CREATE INDEX idx_firs_number ON firs(fir_number);
CREATE INDEX idx_firs_status ON firs(status);
CREATE INDEX idx_firs_case ON firs(case_id);
CREATE INDEX idx_evidence_case ON evidence(case_id);
CREATE INDEX idx_evidence_number ON evidence(evidence_number);
CREATE INDEX idx_dispatches_status ON dispatches(status);
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(is_read);
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at);
CREATE INDEX idx_vehicle_registry_plate ON vehicle_registry(number_plate);

-- ============================================
-- TRIGGERS FOR UPDATED_AT
-- ============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_stations_updated_at BEFORE UPDATE ON stations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_cases_updated_at BEFORE UPDATE ON cases FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_firs_updated_at BEFORE UPDATE ON firs FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_persons_updated_at BEFORE UPDATE ON persons FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_arrests_updated_at BEFORE UPDATE ON arrests FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_evidence_updated_at BEFORE UPDATE ON evidence FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_vehicles_updated_at BEFORE UPDATE ON vehicles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_dispatches_updated_at BEFORE UPDATE ON dispatches FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_vehicle_registry_updated_at BEFORE UPDATE ON vehicle_registry FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
