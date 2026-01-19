-- Police AI Assistant Seed Data
-- Demo data for testing all features

-- ============================================
-- STATIONS
-- ============================================

INSERT INTO stations (name, code, address, city, state, phone, email, jurisdiction_area) VALUES
('Central Police Station', 'CPS001', 'Connaught Place, New Delhi', 'New Delhi', 'Delhi', '011-23456789', 'central@delhipolice.gov.in', 'Central Delhi'),
('South District HQ', 'SDH002', 'Saket, New Delhi', 'New Delhi', 'Delhi', '011-23456790', 'south@delhipolice.gov.in', 'South Delhi'),
('Mumbai Central', 'MCP003', 'Crawford Market, Mumbai', 'Mumbai', 'Maharashtra', '022-23456789', 'central@mumbaipolice.gov.in', 'Mumbai Central'),
('Bangalore City', 'BCP004', 'MG Road, Bangalore', 'Bangalore', 'Karnataka', '080-23456789', 'city@bangalorepolice.gov.in', 'Bangalore City'),
('Chennai North', 'CNP005', 'George Town, Chennai', 'Chennai', 'Tamil Nadu', '044-23456789', 'north@chennaipolice.gov.in', 'Chennai North');

-- ============================================
-- USERS (Passwords are hashed 'password123')
-- ============================================

-- Superadmin
INSERT INTO users (name, email, password_hash, role, station_id, badge_number, rank, phone, is_active) VALUES
('Rajesh Kumar', 'superadmin@police.gov.in', '$2b$10$rKZvVJKJ5xGZxGZxGZxGZeO7qJ5xGZxGZxGZxGZxGZxGZxGZxGZxG', 'superadmin', 1, 'SA001', 'Commissioner', '9876543210', TRUE);

-- Admins
INSERT INTO users (name, email, password_hash, role, station_id, badge_number, rank, phone, is_active) VALUES
('Priya Sharma', 'admin@police.gov.in', '$2b$10$rKZvVJKJ5xGZxGZxGZxGZeO7qJ5xGZxGZxGZxGZxGZxGZxGZxGZxG', 'admin', 1, 'AD001', 'Deputy Commissioner', '9876543211', TRUE),
('Amit Patel', 'admin2@police.gov.in', '$2b$10$rKZvVJKJ5xGZxGZxGZxGZeO7qJ5xGZxGZxGZxGZxGZxGZxGZxGZxG', 'admin', 2, 'AD002', 'Assistant Commissioner', '9876543212', TRUE);

-- Officers
INSERT INTO users (name, email, password_hash, role, station_id, badge_number, rank, phone, is_active) VALUES
('Vikram Singh', 'officer1@police.gov.in', '$2b$10$rKZvVJKJ5xGZxGZxGZxGZeO7qJ5xGZxGZxGZxGZxGZxGZxGZxGZxG', 'officer', 1, 'OF001', 'Inspector', '9876543213', TRUE),
('Lakshmi Iyer', 'officer2@police.gov.in', '$2b$10$rKZvVJKJ5xGZxGZxGZxGZeO7qJ5xGZxGZxGZxGZxGZxGZxGZxGZxG', 'officer', 1, 'OF002', 'Sub-Inspector', '9876543214', TRUE),
('Arjun Reddy', 'officer3@police.gov.in', '$2b$10$rKZvVJKJ5xGZxGZxGZxGZeO7qJ5xGZxGZxGZxGZxGZxGZxGZxGZxG', 'officer', 2, 'OF003', 'Inspector', '9876543215', TRUE),
('Meera Nair', 'officer4@police.gov.in', '$2b$10$rKZvVJKJ5xGZxGZxGZxGZxGZxGZxGZxGZxGZxGZxGZxGZxGZxGZxG', 'officer', 3, 'OF004', 'Constable', '9876543216', TRUE);

-- Dispatchers
INSERT INTO users (name, email, password_hash, role, station_id, badge_number, rank, phone, is_active) VALUES
('Suresh Kumar', 'dispatcher@police.gov.in', '$2b$10$rKZvVJKJ5xGZxGZxGZxGZeO7qJ5xGZxGZxGZxGZxGZxGZxGZxGZxG', 'dispatcher', 1, 'DS001', 'Dispatcher', '9876543217', TRUE);

-- Public test account
INSERT INTO users (name, email, password_hash, role, phone, is_active) VALUES
('Public User', 'public@test.com', '$2b$10$rKZvVJKJ5xGZxGZxGZxGZeO7qJ5xGZxGZxGZxGZxGZxGZxGZxGZxG', 'public', '9876543218', TRUE);

-- ============================================
-- CASES
-- ============================================

INSERT INTO cases (case_number, title, description, status, priority, category, station_id, created_by, incident_date, incident_location) VALUES
('CASE-2024-001', 'Mobile Phone Theft at Market', 'Samsung Galaxy S21 stolen from bag at Connaught Place market', 'investigating', 'medium', 'Theft', 1, 4, '2024-01-15 15:30:00', 'Connaught Place, New Delhi'),
('CASE-2024-002', 'Vehicle Accident - Hit and Run', 'Two-wheeler accident, suspect vehicle fled the scene', 'open', 'high', 'Traffic', 1, 4, '2024-01-16 08:45:00', 'Rajpath, New Delhi'),
('CASE-2024-003', 'Burglary at Residential Complex', 'Break-in at apartment, jewelry and cash stolen', 'investigating', 'high', 'Burglary', 2, 6, '2024-01-14 02:30:00', 'Saket, New Delhi'),
('CASE-2024-004', 'Assault Case', 'Physical altercation between two parties', 'closed', 'medium', 'Assault', 1, 5, '2024-01-10 20:15:00', 'Karol Bagh, New Delhi'),
('CASE-2024-005', 'Cybercrime - Online Fraud', 'Victim lost Rs. 50,000 in online scam', 'investigating', 'medium', 'Cybercrime', 1, 4, '2024-01-17 11:00:00', 'Online'),
('CASE-2024-006', 'Missing Person Report', '16-year-old girl missing since yesterday', 'open', 'critical', 'Missing Person', 2, 6, '2024-01-18 09:00:00', 'Lajpat Nagar, New Delhi'),
('CASE-2024-007', 'Drug Possession', 'Suspect caught with illegal substances', 'investigating', 'high', 'Narcotics', 3, 7, '2024-01-12 22:30:00', 'Andheri, Mumbai'),
('CASE-2024-008', 'Domestic Violence', 'Complaint filed by spouse', 'open', 'high', 'Domestic Violence', 1, 5, '2024-01-19 14:20:00', 'Rohini, New Delhi'),
('CASE-2024-009', 'Vehicle Theft', 'Honda Activa scooter stolen from parking', 'investigating', 'medium', 'Vehicle Theft', 4, 7, '2024-01-13 07:00:00', 'Koramangala, Bangalore'),
('CASE-2024-010', 'Shoplifting', 'Multiple items stolen from retail store', 'closed', 'low', 'Theft', 1, 4, '2024-01-08 16:45:00', 'Sarojini Nagar, New Delhi');

-- ============================================
-- CASE ASSIGNMENTS
-- ============================================

INSERT INTO case_assignments (case_id, user_id, assigned_by, role_in_case) VALUES
(1, 4, 2, 'investigating_officer'),
(2, 4, 2, 'investigating_officer'),
(2, 5, 2, 'assisting_officer'),
(3, 6, 3, 'investigating_officer'),
(4, 5, 2, 'investigating_officer'),
(5, 4, 2, 'investigating_officer'),
(6, 6, 3, 'investigating_officer'),
(7, 7, 2, 'investigating_officer'),
(8, 5, 2, 'investigating_officer'),
(9, 7, 2, 'investigating_officer'),
(10, 4, 2, 'investigating_officer');

-- ============================================
-- CASE LOGS
-- ============================================

INSERT INTO case_logs (case_id, user_id, action, description) VALUES
(1, 4, 'case_created', 'Case created and assigned'),
(1, 4, 'status_updated', 'Status changed from open to investigating'),
(2, 4, 'case_created', 'Hit and run case registered'),
(3, 6, 'case_created', 'Burglary case filed'),
(3, 6, 'evidence_added', 'CCTV footage collected'),
(4, 5, 'case_created', 'Assault case registered'),
(4, 5, 'case_closed', 'Case resolved, parties reconciled'),
(10, 4, 'case_closed', 'Suspect identified and items recovered');

-- ============================================
-- FIRs
-- ============================================

INSERT INTO firs (fir_number, case_id, station_id, filed_by, complainant_name, complainant_phone, complainant_address, incident_description, incident_date, incident_location, status, sections_applied, ai_generated) VALUES
('FIR-2024-001', 1, 1, 4, 'Rahul Verma', '9876543220', 'Dwarka, New Delhi', 'My Samsung Galaxy S21 mobile phone was stolen from my bag while I was shopping at Connaught Place market around 3 PM. The phone is black in color.', '2024-01-15 15:30:00', 'Connaught Place, New Delhi', 'investigating', 'IPC 379 (Theft)', TRUE),
('FIR-2024-002', 2, 1, 4, 'Anjali Gupta', '9876543221', 'Vasant Vihar, New Delhi', 'A car hit my two-wheeler from behind and fled without stopping. I sustained minor injuries. The car was white in color, possibly a sedan.', '2024-01-16 08:45:00', 'Rajpath, New Delhi', 'assigned', 'IPC 279, 337, 338 (Rash driving, causing hurt)', FALSE),
('FIR-2024-003', 3, 2, 6, 'Deepak Malhotra', '9876543222', 'Saket, New Delhi', 'My apartment was broken into during the night. Gold jewelry worth Rs. 2 lakhs and cash Rs. 50,000 were stolen. The lock was broken.', '2024-01-14 02:30:00', 'Saket, New Delhi', 'investigating', 'IPC 457, 380 (Lurking house-trespass, theft)', FALSE),
('FIR-2024-004', 5, 1, 4, 'Neha Kapoor', '9876543223', 'Pitampura, New Delhi', 'I received a call claiming to be from my bank. They asked for my OTP and I shared it. Later I found Rs. 50,000 was debited from my account.', '2024-01-17 11:00:00', 'Online', 'investigating', 'IPC 420 (Cheating), IT Act 66D', FALSE),
('FIR-2024-005', 6, 2, 6, 'Ramesh Kumar', '9876543224', 'Lajpat Nagar, New Delhi', 'My daughter Priya, age 16, left home yesterday morning for school but did not return. She is wearing a blue school uniform. Height 5\'4", fair complexion.', '2024-01-18 09:00:00', 'Lajpat Nagar, New Delhi', 'filed', 'Missing Person Report', FALSE),
('FIR-2024-006', 7, 3, 7, 'Constable Meera Nair', '9876543216', 'Andheri Police Station', 'During routine checking, suspect was found carrying 50 grams of suspected narcotic substance. Suspect identified as Ravi Sharma, age 28.', '2024-01-12 22:30:00', 'Andheri, Mumbai', 'investigating', 'NDPS Act Section 20, 21', FALSE),
('FIR-2024-007', 9, 4, 7, 'Sunil Reddy', '9876543225', 'Koramangala, Bangalore', 'My Honda Activa scooter (KA-03-MN-5678) was stolen from the parking area of my apartment complex between 11 PM and 7 AM.', '2024-01-13 07:00:00', 'Koramangala, Bangalore', 'investigating', 'IPC 379 (Theft of vehicle)', FALSE),
('FIR-2024-008', 10, 1, 4, 'Store Manager - Fashion Hub', '9876543226', 'Sarojini Nagar, New Delhi', 'CCTV footage shows a person stealing multiple clothing items worth Rs. 15,000. Suspect is a male, approximately 25 years old.', '2024-01-08 16:45:00', 'Sarojini Nagar, New Delhi', 'resolved', 'IPC 379 (Theft)', FALSE);

-- ============================================
-- PERSONS
-- ============================================

INSERT INTO persons (name, alias, age, gender, phone, address, identification_marks) VALUES
('Ravi Sharma', 'Ravi', 28, 'Male', '9876543230', 'Andheri East, Mumbai', 'Scar on left cheek'),
('Unknown Suspect', NULL, NULL, 'Male', NULL, NULL, 'Approximately 25 years, medium build'),
('Priya Kumar', NULL, 16, 'Female', '9876543231', 'Lajpat Nagar, New Delhi', 'Wearing blue school uniform'),
('Mohit Verma', 'Monu', 32, 'Male', '9876543232', 'Karol Bagh, New Delhi', 'Tattoo on right arm'),
('Sanjay Gupta', NULL, 45, 'Male', '9876543233', 'Dwarka, New Delhi', 'None');

-- ============================================
-- PERSON ROLES
-- ============================================

INSERT INTO person_roles (person_id, case_id, role, notes, added_by) VALUES
(1, 7, 'suspect', 'Caught with narcotic substances', 7),
(2, 10, 'suspect', 'Identified from CCTV footage', 4),
(3, 6, 'victim', 'Missing person', 6),
(4, 4, 'suspect', 'Involved in assault', 5),
(5, 1, 'witness', 'Saw the theft occur', 4);

-- ============================================
-- ARRESTS
-- ============================================

INSERT INTO arrests (arrest_number, person_id, case_id, arrested_by, arrest_date, arrest_location, custody_status, notes) VALUES
('ARR-2024-001', 1, 7, 7, '2024-01-12 22:30:00', 'Andheri, Mumbai', 'in_custody', 'Arrested during routine checking'),
('ARR-2024-002', 2, 10, 4, '2024-01-09 10:00:00', 'Sarojini Nagar, New Delhi', 'released', 'Released after recovery of stolen items'),
('ARR-2024-003', 4, 4, 5, '2024-01-10 21:00:00', 'Karol Bagh, New Delhi', 'bailed', 'Released on bail');

-- ============================================
-- CHARGES
-- ============================================

INSERT INTO charges (arrest_id, section, description, charge_type) VALUES
(1, 'NDPS Act Section 20', 'Possession of narcotic substance', 'Criminal'),
(1, 'NDPS Act Section 21', 'Punishment for contravention', 'Criminal'),
(2, 'IPC 379', 'Theft', 'Criminal'),
(3, 'IPC 323', 'Voluntarily causing hurt', 'Criminal'),
(3, 'IPC 504', 'Intentional insult', 'Criminal');

-- ============================================
-- EVIDENCE
-- ============================================

INSERT INTO evidence (evidence_number, case_id, description, type, location, status, collected_by, collected_date, storage_location) VALUES
('EVD-2024-001', 1, 'CCTV footage from market', 'Digital', 'Connaught Place Market', 'stored', 4, '2024-01-15 18:00:00', 'Evidence Room A, CPS001'),
('EVD-2024-002', 2, 'Broken side mirror from suspect vehicle', 'Physical', 'Accident scene', 'stored', 4, '2024-01-16 09:30:00', 'Evidence Room A, CPS001'),
('EVD-2024-003', 3, 'Broken door lock', 'Physical', 'Victim residence', 'stored', 6, '2024-01-14 08:00:00', 'Evidence Room B, SDH002'),
('EVD-2024-004', 3, 'CCTV footage from building', 'Digital', 'Residential complex', 'stored', 6, '2024-01-14 10:00:00', 'Evidence Room B, SDH002'),
('EVD-2024-005', 7, 'Narcotic substance (50g)', 'Physical', 'Suspect possession', 'stored', 7, '2024-01-12 22:30:00', 'Evidence Room C, MCP003'),
('EVD-2024-006', 10, 'CCTV footage showing theft', 'Digital', 'Fashion Hub store', 'stored', 4, '2024-01-08 17:00:00', 'Evidence Room A, CPS001'),
('EVD-2024-007', 10, 'Recovered stolen items', 'Physical', 'Suspect residence', 'released', 4, '2024-01-09 11:00:00', 'Returned to owner');

-- ============================================
-- EVIDENCE LOGS
-- ============================================

INSERT INTO evidence_logs (evidence_id, user_id, action, from_location, to_location, notes) VALUES
(1, 4, 'collected', 'Connaught Place Market', 'Evidence Room A', 'Collected from market security'),
(1, 4, 'stored', 'Transport', 'Evidence Room A, CPS001', 'Stored in secure locker'),
(3, 6, 'collected', 'Victim residence', 'Evidence Room B', 'Collected during investigation'),
(5, 7, 'collected', 'Arrest location', 'Evidence Room C', 'Seized during arrest'),
(7, 4, 'released', 'Evidence Room A', 'Owner', 'Returned to store owner after case closure');

-- ============================================
-- VEHICLES
-- ============================================

INSERT INTO vehicles (vehicle_number, vehicle_type, model, station_id, status) VALUES
('DL-01-P-1234', 'Patrol Car', 'Mahindra Bolero', 1, 'available'),
('DL-01-P-1235', 'Patrol Car', 'Tata Safari', 1, 'in_use'),
('DL-02-P-5678', 'Patrol Car', 'Mahindra Scorpio', 2, 'available'),
('MH-01-P-9012', 'Patrol Bike', 'Royal Enfield', 3, 'available'),
('KA-03-P-3456', 'Patrol Car', 'Toyota Innova', 4, 'maintenance');

-- ============================================
-- UNITS
-- ============================================

INSERT INTO units (unit_name, unit_type, station_id) VALUES
('Patrol Unit Alpha', 'Patrol', 1),
('Patrol Unit Bravo', 'Patrol', 1),
('Investigation Unit', 'Investigation', 1),
('Traffic Unit', 'Traffic', 1),
('Patrol Unit Charlie', 'Patrol', 2);

-- ============================================
-- DISPATCHES
-- ============================================

INSERT INTO dispatches (dispatch_number, incident_type, incident_description, incident_location, priority, status, assigned_unit_id, assigned_vehicle_id, assigned_officer_id, dispatcher_id, dispatch_time, arrival_time, resolution_time, response_time_minutes) VALUES
('DISP-2024-001', 'Theft', 'Mobile phone theft reported', 'Connaught Place, New Delhi', 'medium', 'resolved', 1, 1, 4, 8, '2024-01-15 15:35:00', '2024-01-15 15:50:00', '2024-01-15 16:30:00', 15),
('DISP-2024-002', 'Accident', 'Hit and run accident', 'Rajpath, New Delhi', 'high', 'resolved', 1, 2, 4, 8, '2024-01-16 08:50:00', '2024-01-16 09:05:00', '2024-01-16 10:00:00', 15),
('DISP-2024-003', 'Burglary', 'Break-in reported', 'Saket, New Delhi', 'high', 'resolved', 5, 3, 6, 8, '2024-01-14 07:00:00', '2024-01-14 07:20:00', '2024-01-14 09:00:00', 20);

-- ============================================
-- NOTIFICATIONS
-- ============================================

INSERT INTO notifications (user_id, title, message, type, related_entity_type, related_entity_id) VALUES
(4, 'New Case Assigned', 'You have been assigned to CASE-2024-001: Mobile Phone Theft', 'info', 'case', 1),
(4, 'New Case Assigned', 'You have been assigned to CASE-2024-002: Vehicle Accident', 'info', 'case', 2),
(6, 'Critical Case', 'Missing person case CASE-2024-006 requires immediate attention', 'alert', 'case', 6),
(5, 'Case Closed', 'CASE-2024-004 has been successfully closed', 'success', 'case', 4),
(7, 'Evidence Collected', 'New evidence added to CASE-2024-007', 'info', 'evidence', 5);

-- ============================================
-- AUDIT LOGS
-- ============================================

INSERT INTO audit_logs (user_id, action, entity_type, entity_id, ip_address, details, severity) VALUES
(1, 'login', 'user', 1, '192.168.1.100', '{"success": true}', 'info'),
(2, 'case_created', 'case', 1, '192.168.1.101', '{"case_number": "CASE-2024-001"}', 'info'),
(4, 'evidence_added', 'evidence', 1, '192.168.1.102', '{"evidence_number": "EVD-2024-001"}', 'info'),
(7, 'arrest_made', 'arrest', 1, '192.168.1.103', '{"arrest_number": "ARR-2024-001"}', 'warning'),
(5, 'case_closed', 'case', 4, '192.168.1.104', '{"case_number": "CASE-2024-004"}', 'info');

-- ============================================
-- OFFICER AVAILABILITY
-- ============================================

INSERT INTO officer_availability (user_id, date, shift, status) VALUES
(4, '2024-01-20', 'morning', 'on_duty'),
(4, '2024-01-20', 'evening', 'off_duty'),
(5, '2024-01-20', 'morning', 'on_duty'),
(5, '2024-01-20', 'night', 'on_duty'),
(6, '2024-01-20', 'evening', 'on_duty'),
(7, '2024-01-20', 'morning', 'on_duty');

-- ============================================
-- VEHICLE REGISTRY
-- ============================================

INSERT INTO vehicle_registry (number_plate, owner_name, owner_phone, owner_address, vehicle_make, vehicle_model, vehicle_color, status, registration_date) VALUES
('DL01AB1234', 'Rajesh Kumar', '9876543210', 'Dwarka, New Delhi', 'Maruti', 'Swift', 'White', 'active', '2020-05-15'),
('MH02CD5678', 'Priya Sharma', '9876543211', 'Andheri, Mumbai', 'Honda', 'City', 'Silver', 'active', '2019-08-20'),
('KA03EF9012', 'Amit Patel', '9876543212', 'Koramangala, Bangalore', 'Hyundai', 'Creta', 'Red', 'active', '2021-03-10'),
('TN04GH3456', 'Lakshmi Iyer', '9876543213', 'T Nagar, Chennai', 'Toyota', 'Innova', 'Black', 'stolen', '2018-11-25'),
('DL05IJ7890', 'Vikram Singh', '9876543240', 'Rohini, New Delhi', 'Mahindra', 'XUV500', 'Blue', 'stolen', '2022-01-15'),
('KA03MN5678', 'Sunil Reddy', '9876543225', 'Koramangala, Bangalore', 'Honda', 'Activa', 'Grey', 'stolen', '2021-06-10'),
('HR26DQ5551', 'Arjun Mehta', '9876543250', 'Gurgaon, Haryana', 'Maruti', 'Brezza', 'White', 'active', '2023-07-20');
