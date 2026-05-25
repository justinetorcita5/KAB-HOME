-- KAB-HOME Database Schema
-- Kabankalan Boarding House & Apartment Finder

CREATE DATABASE IF NOT EXISTS kabhome_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE kabhome_db;

-- Users Table (Tenant, Owner, Admin)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fullname VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    role ENUM('tenant','owner','admin') NOT NULL DEFAULT 'tenant',
    avatar VARCHAR(255) DEFAULT NULL,
    is_verified TINYINT(1) DEFAULT 0,
    is_active TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Barangays in Kabankalan City
CREATE TABLE IF NOT EXISTS barangays (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    lat DECIMAL(10,7) NOT NULL,
    lng DECIMAL(10,7) NOT NULL
);

-- Properties Table
CREATE TABLE IF NOT EXISTS properties (
    id INT AUTO_INCREMENT PRIMARY KEY,
    owner_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    type ENUM('boarding_house','apartment','dormitory','room') NOT NULL,
    address TEXT NOT NULL,
    barangay_id INT,
    lat DECIMAL(10,7),
    lng DECIMAL(10,7),
    price DECIMAL(10,2) NOT NULL,
    price_period ENUM('monthly','weekly','daily') DEFAULT 'monthly',
    bedrooms INT DEFAULT 1,
    bathrooms INT DEFAULT 1,
    max_occupants INT DEFAULT 1,
    amenities JSON,
    rules TEXT,
    status ENUM('available','occupied','maintenance','pending','rejected') DEFAULT 'pending',
    rejection_reason TEXT DEFAULT NULL,
    is_featured TINYINT(1) DEFAULT 0,
    is_approved TINYINT(1) DEFAULT 0,
    views INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (barangay_id) REFERENCES barangays(id) ON SET NULL
);

-- Property Images
CREATE TABLE IF NOT EXISTS property_images (
    id INT AUTO_INCREMENT PRIMARY KEY,
    property_id INT NOT NULL,
    image_url VARCHAR(255) NOT NULL,
    is_primary TINYINT(1) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE
);

-- Inquiries / Bookings
CREATE TABLE IF NOT EXISTS inquiries (
    id INT AUTO_INCREMENT PRIMARY KEY,
    property_id INT NOT NULL,
    tenant_id INT NOT NULL,
    message TEXT,
    move_in_date DATE,
    status ENUM('pending','viewed','accepted','rejected','cancelled') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE,
    FOREIGN KEY (tenant_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Reviews
CREATE TABLE IF NOT EXISTS reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    property_id INT NOT NULL,
    tenant_id INT NOT NULL,
    rating INT CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE,
    FOREIGN KEY (tenant_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Saved/Favorites
CREATE TABLE IF NOT EXISTS saved_properties (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tenant_id INT NOT NULL,
    property_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_save (tenant_id, property_id),
    FOREIGN KEY (tenant_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE
);

-- Notifications
CREATE TABLE IF NOT EXISTS notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    type ENUM('inquiry','review','approval','system') DEFAULT 'system',
    is_read TINYINT(1) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Insert Kabankalan Barangays
INSERT INTO barangays (name, lat, lng) VALUES
('Poblacion', 9.9879, 122.8139),
('Bagonbon', 9.9950, 122.8200),
('Bantayan', 9.9800, 122.8050),
('Binicuil', 9.9700, 122.7900),
('Camingawan', 10.0050, 122.8100),
('Caningay', 9.9600, 122.8300),
('Canlandog', 9.9750, 122.8400),
('Cansilayan', 10.0100, 122.7950),
('Crossing Pulupandan', 9.9850, 122.8250),
('Cuenca', 10.0200, 122.8050),
('Daan Banwa', 9.9650, 122.7800),
('Doldol', 9.9900, 122.7700),
('Fatima', 9.9950, 122.8350),
('Guanzon', 10.0150, 122.8200),
('Guinpana-an', 9.9550, 122.8150),
('Ilijan', 9.9800, 122.8300),
('Lag-asan', 9.9700, 122.8450),
('Lantangan', 9.9650, 122.8000),
('Linaban', 9.9750, 122.7650),
('Magballo', 10.0000, 122.7850),
('Mailum', 9.9600, 122.8500),
('Malagab-i', 10.0250, 122.7900),
('Mambagaton', 9.9850, 122.7750),
('Ngalan', 9.9900, 122.8050),
('Odiong', 10.0050, 122.8300),
('Orong', 9.9550, 122.7950),
('Pandan', 9.9700, 122.8100),
('Pinocutan', 10.0100, 122.8450),
('Prosperidad', 9.9800, 122.7550),
('Sagasa', 10.0300, 122.8150),
('Salvacion', 9.9950, 122.7650),
('Salong', 9.9650, 122.8600),
('San Miguel', 10.0200, 122.8350),
('Sañor', 9.9750, 122.7500),
('Tabugon', 10.0000, 122.8600),
('Tacuyong', 9.9550, 122.8700),
('Tagukon', 9.9850, 122.8500),
('Talaptap', 10.0100, 122.7700),
('Talubangi', 9.9600, 122.7600),
('Tan-awan', 10.0350, 122.8000),
('Tapi', 9.9700, 122.8700),
('Tiglawigan', 9.9800, 122.7400),
('Tinampa-an', 10.0000, 122.7500),
('Togbon', 9.9650, 122.8800),
('Tolonganon', 10.0150, 122.7600),
('Tuburan', 9.9550, 122.8400),
('Tumco', 9.9900, 122.7300),
('Vista Alegre', 10.0050, 122.7450);

-- Default Admin User (password: admin123)
INSERT INTO users (fullname, email, password, role, is_verified, is_active) VALUES
('KAB-HOME Admin', 'admin@kabhome.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', 1, 1);

-- Sample Owner
INSERT INTO users (fullname, email, password, phone, role, is_verified, is_active) VALUES
('Maria Santos', 'owner@kabhome.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '09171234567', 'owner', 1, 1);

-- Sample Tenant
INSERT INTO users (fullname, email, password, phone, role, is_verified, is_active) VALUES
('Juan Dela Cruz', 'tenant@kabhome.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '09281234567', 'tenant', 1, 1);

-- Sample Properties
INSERT INTO properties (owner_id, title, description, type, address, barangay_id, lat, lng, price, bedrooms, bathrooms, max_occupants, amenities, status, is_approved, is_featured) VALUES
(2, 'Cozy Studio near Kabankalan City Hall', 'Clean and affordable studio unit near the city center. Perfect for students and young professionals.', 'studio', 'Brgy. Poblacion, Kabankalan City', 1, 9.9879, 122.8139, 2500.00, 1, 1, 2, '["WiFi","Water","Electric","Kitchen","Parking"]', 'available', 1, 1),
(2, 'Spacious Boarding House Room - Bantayan', 'Fully furnished room with daily cleaning service. Near schools and markets.', 'boarding_house', 'Brgy. Bantayan, Kabankalan City', 3, 9.9800, 122.8050, 1800.00, 1, 1, 1, '["WiFi","Water","Electric","Laundry"]', 'available', 1, 1),
(2, 'Modern Apartment Unit - Bagonbon', '2-bedroom apartment with complete amenities. Family-friendly neighborhood.', 'apartment', 'Brgy. Bagonbon, Kabankalan City', 2, 9.9950, 122.8200, 5500.00, 2, 1, 4, '["WiFi","Water","Electric","Kitchen","Parking","Security"]', 'available', 1, 1);
