-- ============================================
-- Hospital Blood Bank Management System (BBMS)
-- MySQL Database Schema + Sample Data
-- ============================================

CREATE DATABASE IF NOT EXISTS bbms_db;
USE bbms_db;

-- ============================================
-- USERS TABLE (Auth)
-- ============================================
CREATE TABLE IF NOT EXISTS users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'staff') NOT NULL DEFAULT 'staff',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- DONORS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS donors (
  donor_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(100),
  blood_group ENUM('A+','A-','B+','B-','AB+','AB-','O+','O-') NOT NULL,
  age INT NOT NULL CHECK (age >= 18),
  gender ENUM('Male','Female','Other') DEFAULT 'Male',
  address TEXT,
  last_donation_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================
-- BLOOD UNITS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS blood_units (
  unit_id INT AUTO_INCREMENT PRIMARY KEY,
  blood_group ENUM('A+','A-','B+','B-','AB+','AB-','O+','O-') NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  collection_date DATE NOT NULL,
  expiry_date DATE NOT NULL,
  status ENUM('available','reserved','expired','issued') DEFAULT 'available',
  donor_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (donor_id) REFERENCES donors(donor_id) ON DELETE SET NULL
);

-- ============================================
-- PATIENTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS patients (
  patient_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  age INT NOT NULL,
  gender ENUM('Male','Female','Other') DEFAULT 'Male',
  blood_group ENUM('A+','A-','B+','B-','AB+','AB-','O+','O-') NOT NULL,
  phone VARCHAR(20),
  ward VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- BLOOD REQUESTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS blood_requests (
  request_id INT AUTO_INCREMENT PRIMARY KEY,
  patient_id INT,
  blood_group ENUM('A+','A-','B+','B-','AB+','AB-','O+','O-') NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  emergency_level ENUM('normal','urgent','critical') DEFAULT 'normal',
  status ENUM('pending','approved','rejected','fulfilled') DEFAULT 'pending',
  request_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  notes TEXT,
  requested_by INT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE SET NULL,
  FOREIGN KEY (requested_by) REFERENCES users(user_id) ON DELETE SET NULL
);

-- ============================================
-- BLOOD ISSUES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS blood_issues (
  issue_id INT AUTO_INCREMENT PRIMARY KEY,
  request_id INT,
  unit_id INT,
  blood_group ENUM('A+','A-','B+','B-','AB+','AB-','O+','O-') NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  issue_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  issued_by INT,
  FOREIGN KEY (request_id) REFERENCES blood_requests(request_id) ON DELETE SET NULL,
  FOREIGN KEY (unit_id) REFERENCES blood_units(unit_id) ON DELETE SET NULL,
  FOREIGN KEY (issued_by) REFERENCES users(user_id) ON DELETE SET NULL
);

-- ============================================
-- ALERTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS alerts (
  alert_id INT AUTO_INCREMENT PRIMARY KEY,
  type ENUM('low_stock','expiring','expired','emergency') NOT NULL,
  message TEXT NOT NULL,
  blood_group ENUM('A+','A-','B+','B-','AB+','AB-','O+','O-'),
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- SETTINGS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS settings (
  setting_id INT AUTO_INCREMENT PRIMARY KEY,
  setting_key VARCHAR(50) UNIQUE NOT NULL,
  setting_value VARCHAR(255) NOT NULL
);

-- ============================================
-- DEFAULT SETTINGS
-- ============================================
INSERT INTO settings (setting_key, setting_value) VALUES
('low_stock_threshold', '10'),
('expiry_warning_days', '7'),
('donation_gap_days', '90')
ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value);

-- ============================================
-- SAMPLE DATA
-- ============================================

-- Admin user (password: admin123 - bcrypt hashed)
INSERT INTO users (name, email, password, role) VALUES
('Admin User', 'admin@bbms.com', '$2b$10$rICGcNMKqLfLPnsNqGJkh.YI/cz2YOK7dFAXD4rFpMcLMBs4fOaRy', 'admin'),
('Staff User', 'staff@bbms.com', '$2b$10$rICGcNMKqLfLPnsNqGJkh.YI/cz2YOK7dFAXD4rFpMcLMBs4fOaRy', 'staff');

-- Sample Donors
INSERT INTO donors (name, phone, email, blood_group, age, gender, address, last_donation_date) VALUES
('Rajesh Kumar', '9876543210', 'rajesh@email.com', 'A+', 28, 'Male', '123 MG Road, Delhi', '2026-03-15'),
('Priya Sharma', '9876543211', 'priya@email.com', 'B+', 32, 'Female', '456 Park Street, Mumbai', '2026-02-20'),
('Amit Singh', '9876543212', 'amit@email.com', 'O+', 25, 'Male', '789 Nehru Nagar, Bangalore', '2026-04-01'),
('Sunita Devi', '9876543213', 'sunita@email.com', 'AB+', 30, 'Female', '101 Lake View, Chennai', '2026-01-10'),
('Mohammad Ali', '9876543214', 'ali@email.com', 'O-', 35, 'Male', '202 Civil Lines, Hyderabad', '2026-03-28'),
('Kavita Patel', '9876543215', 'kavita@email.com', 'A-', 27, 'Female', '303 Ring Road, Ahmedabad', '2026-04-10'),
('Rahul Verma', '9876543216', 'rahul@email.com', 'B-', 29, 'Male', '404 Mall Road, Lucknow', '2026-02-05'),
('Deepa Nair', '9876543217', 'deepa@email.com', 'AB-', 31, 'Female', '505 Beach Road, Kochi', '2026-03-20'),
('Suresh Reddy', '9876543218', 'suresh@email.com', 'O+', 33, 'Male', '606 Jubilee Hills, Hyderabad', '2026-04-15'),
('Anita Gupta', '9876543219', 'anita@email.com', 'A+', 26, 'Female', '707 Connaught Place, Delhi', '2026-01-25');

-- Sample Blood Units
INSERT INTO blood_units (blood_group, quantity, collection_date, expiry_date, status, donor_id) VALUES
('A+', 15, '2026-04-01', '2026-05-15', 'available', 1),
('A+', 8, '2026-04-10', '2026-05-25', 'available', 10),
('A-', 3, '2026-04-10', '2026-05-25', 'available', 6),
('B+', 12, '2026-03-20', '2026-05-04', 'available', 2),
('B-', 2, '2026-04-05', '2026-05-20', 'available', 7),
('AB+', 6, '2026-03-15', '2026-04-29', 'available', 4),
('AB-', 4, '2026-04-15', '2026-05-30', 'available', 8),
('O+', 20, '2026-04-01', '2026-05-16', 'available', 3),
('O+', 10, '2026-04-15', '2026-05-30', 'available', 9),
('O-', 5, '2026-03-28', '2026-05-12', 'available', 5);

-- Sample Patients
INSERT INTO patients (name, age, gender, blood_group, phone, ward) VALUES
('Vikram Mehta', 45, 'Male', 'A+', '9988776655', 'Ward A'),
('Shalini Roy', 38, 'Female', 'B+', '9988776656', 'Ward B'),
('Arjun Das', 52, 'Male', 'O-', '9988776657', 'ICU'),
('Meera Iyer', 29, 'Female', 'AB+', '9988776658', 'Ward C'),
('Ravi Teja', 60, 'Male', 'O+', '9988776659', 'Emergency');

-- Sample Blood Requests
INSERT INTO blood_requests (patient_id, blood_group, quantity, emergency_level, status, notes) VALUES
(1, 'A+', 2, 'normal', 'pending', 'Scheduled surgery on May 5'),
(2, 'B+', 1, 'urgent', 'approved', 'Post-accident transfusion needed'),
(3, 'O-', 3, 'critical', 'pending', 'Emergency surgery - critical condition'),
(4, 'AB+', 1, 'normal', 'fulfilled', 'Routine transfusion'),
(5, 'O+', 2, 'urgent', 'pending', 'Hemoglobin level critically low');

-- Sample Blood Issues
INSERT INTO blood_issues (request_id, unit_id, blood_group, quantity, issue_date) VALUES
(4, 6, 'AB+', 1, '2026-04-20 10:30:00');

-- Sample Alerts
INSERT INTO alerts (type, message, blood_group) VALUES
('low_stock', 'B- blood stock is critically low (2 units remaining)', 'B-'),
('low_stock', 'A- blood stock is low (3 units remaining)', 'A-'),
('expiring', 'AB+ blood units expiring on 2026-04-29', 'AB+'),
('emergency', 'Critical emergency request for O- blood (3 units)', 'O-'),
('expiring', 'B+ blood units expiring on 2026-05-04', 'B+');
