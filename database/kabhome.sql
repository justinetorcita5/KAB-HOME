-- KAB-Home Database Schema & Seed Data
-- Kabankalan City Boarding House & Apartment Finder
-- Import into phpMyAdmin or run via MySQL CLI

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET time_zone = "+00:00";
SET NAMES utf8mb4;

-- Create and use database
CREATE DATABASE IF NOT EXISTS kabhome CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE kabhome;

-- =============================================
-- TABLE: users
-- =============================================
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(150) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `role` ENUM('tenant','landlord','admin') NOT NULL DEFAULT 'tenant',
  `phone` VARCHAR(20) DEFAULT NULL,
  `avatar` VARCHAR(255) DEFAULT NULL,
  `is_verified` TINYINT(1) NOT NULL DEFAULT 0,
  `is_banned` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_email` (`email`),
  INDEX `idx_role` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- TABLE: barangays
-- =============================================
CREATE TABLE IF NOT EXISTS `barangays` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `latitude` DECIMAL(10,8) NOT NULL,
  `longitude` DECIMAL(11,8) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- TABLE: listings
-- =============================================
CREATE TABLE IF NOT EXISTS `listings` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NOT NULL,
  `title` VARCHAR(200) NOT NULL,
  `description` TEXT DEFAULT NULL,
  `type` ENUM('boarding_house','apartment','bedspace') NOT NULL,
  `price_min` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `price_max` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `address` VARCHAR(300) DEFAULT NULL,
  `barangay` VARCHAR(100) DEFAULT NULL,
  `barangay_id` INT DEFAULT NULL,
  `latitude` DECIMAL(10,8) DEFAULT NULL,
  `longitude` DECIMAL(11,8) DEFAULT NULL,
  `amenities` JSON DEFAULT NULL,
  `available_slots` INT NOT NULL DEFAULT 0,
  `gender_preference` ENUM('male','female','any') NOT NULL DEFAULT 'any',
  `status` ENUM('pending','approved','rejected','archived') NOT NULL DEFAULT 'pending',
  `rejection_reason` TEXT DEFAULT NULL,
  `is_featured` TINYINT(1) NOT NULL DEFAULT 0,
  `views` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`barangay_id`) REFERENCES `barangays`(`id`) ON DELETE SET NULL,
  INDEX `idx_status` (`status`),
  INDEX `idx_type` (`type`),
  INDEX `idx_barangay_id` (`barangay_id`),
  INDEX `idx_featured` (`is_featured`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- TABLE: listing_images
-- =============================================
CREATE TABLE IF NOT EXISTS `listing_images` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `listing_id` INT NOT NULL,
  `image_path` VARCHAR(255) NOT NULL,
  `is_primary` TINYINT(1) NOT NULL DEFAULT 0,
  `sort_order` INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  FOREIGN KEY (`listing_id`) REFERENCES `listings`(`id`) ON DELETE CASCADE,
  INDEX `idx_listing_id` (`listing_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- TABLE: inquiries
-- =============================================
CREATE TABLE IF NOT EXISTS `inquiries` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `listing_id` INT NOT NULL,
  `sender_id` INT DEFAULT NULL,
  `landlord_id` INT NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `phone` VARCHAR(20) DEFAULT NULL,
  `message` TEXT NOT NULL,
  `move_in_date` DATE DEFAULT NULL,
  `status` ENUM('new','read','replied') NOT NULL DEFAULT 'new',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  FOREIGN KEY (`listing_id`) REFERENCES `listings`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`landlord_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  INDEX `idx_landlord_id` (`landlord_id`),
  INDEX `idx_listing_id` (`listing_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- TABLE: favorites
-- =============================================
CREATE TABLE IF NOT EXISTS `favorites` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NOT NULL,
  `listing_id` INT NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_fav` (`user_id`, `listing_id`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`listing_id`) REFERENCES `listings`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- TABLE: reviews
-- =============================================
CREATE TABLE IF NOT EXISTS `reviews` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `listing_id` INT NOT NULL,
  `user_id` INT NOT NULL,
  `rating` TINYINT NOT NULL CHECK (`rating` BETWEEN 1 AND 5),
  `comment` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  FOREIGN KEY (`listing_id`) REFERENCES `listings`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  UNIQUE KEY `unique_review` (`listing_id`, `user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- SEED: Barangays (Kabankalan City)
-- =============================================
INSERT INTO `barangays` (`name`, `latitude`, `longitude`) VALUES
('Abo-abo',       9.99500000, 122.84500000),
('Agramon',       9.96500000, 122.78500000),
('Aigangon',      10.01500000, 122.82500000),
('Ayungon',       9.99200000, 122.83100000),
('Bacolod',       9.97800000, 122.85000000),
('Bagonbon',      10.00100000, 122.80800000),
('Bagaubad',      9.95500000, 122.84500000),
('Bagtic',        10.02500000, 122.81000000),
('Bantayan',      9.97100000, 122.79500000),
('Batulongan',    9.94500000, 122.81000000),
('Bayong-bayong', 9.97000000, 122.86000000),
('Binicuil',      9.95800000, 122.81900000),
('Calayugan',     9.93500000, 122.79500000),
('Calumangan',    9.94800000, 122.83000000),
('Camansi',       9.98900000, 122.84200000),
('Camingawan',    9.97500000, 122.80200000),
('Camindangan',   10.03500000, 122.80000000),
('Cogon',         9.98500000, 122.80500000),
('Dolis',         9.94000000, 122.85500000),
('Ilaya',         9.97500000, 122.83500000),
('Mag-abo',       9.96200000, 122.83600000),
('Mag-aso',       10.00500000, 122.85000000),
('Malabago',      10.01800000, 122.78000000),
('Malabug',       10.04000000, 122.79500000),
('Manlun',        10.03000000, 122.77000000),
('Napoles',       10.01000000, 122.76000000),
('Oringao',       9.96800000, 122.82500000),
('Orong',         9.99800000, 122.82000000),
('Paglaum',       9.96000000, 122.77000000),
('Poblacion',     9.98360000, 122.81360000),
('Quinabalan',    9.98800000, 122.86500000),
('Salinas',       9.95000000, 122.78000000),
('San Jose',      9.99200000, 122.79000000),
('Sirabong',      10.02000000, 122.84000000),
('Suba',          9.98000000, 122.82000000),
('Tabla',         9.96800000, 122.84500000),
('Tigui',         10.04500000, 122.81500000);

-- =============================================
-- SEED: Users
-- Admin password: admin123 | Landlord: password123 | Tenant: password123
-- =============================================
INSERT INTO `users` (`name`, `email`, `password`, `role`, `phone`, `is_verified`) VALUES
('Admin KAB-Home', 'admin@kabhome.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', '09001234567', 1),
('Maria Santos', 'maria@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'landlord', '09171234567', 1),
('Jose Reyes', 'jose@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'landlord', '09281234567', 1),
('Ana Cruz', 'ana@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'landlord', '09391234567', 1),
('Carlos Tan', 'carlos@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'tenant', '09451234567', 1),
('Lena Gomez', 'lena@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'tenant', '09561234567', 1);

-- NOTE: All passwords above are hashed version of "password" using bcrypt
-- For admin@kabhome.com use password: password (update via PHP after setup)

-- =============================================
-- SEED: Listings (10 approved across barangays)
-- =============================================
INSERT INTO `listings` (`user_id`, `title`, `description`, `type`, `price_min`, `price_max`, `address`, `barangay`, `barangay_id`, `latitude`, `longitude`, `amenities`, `available_slots`, `gender_preference`, `status`, `is_featured`, `views`) VALUES
(2, 'Santos Boarding House - Poblacion', 'Clean and affordable boarding house near Kabankalan City Hall. Walking distance to public market, schools, and commercial establishments. 24/7 security with CCTV. Newly renovated rooms with good ventilation.', 'boarding_house', 1500.00, 2500.00, 'Purok 3, Poblacion, Kabankalan City', 'Poblacion', 1, 9.98420000, 122.81450000, '["wifi","water","electric","cctv","laundry"]', 4, 'any', 'approved', 1, 342),
(2, 'Camingawan Studio Apartments', 'Modern studio apartments with complete amenities. Ideal for young professionals and students. Each unit has its own CR and kitchen area. Gated community with 24/7 guard.', 'studio', 3500.00, 5000.00, 'Blk 5, Camingawan, Kabankalan City', 'Camingawan', 2, 9.97550000, 122.80280000, '["wifi","aircon","water","electric","parking","kitchen","cctv"]', 2, 'any', 'approved', 1, 215),
(3, 'Reyes Family Apartment - Oringao', 'Spacious 2-bedroom apartments in a quiet neighborhood. Perfect for families and couples. Has a small garden and covered parking. Near Oringao public school and chapel.', 'apartment', 4000.00, 6000.00, 'Sitio Maligaya, Oringao, Kabankalan City', 'Oringao', 3, 9.96860000, 122.82560000, '["water","electric","parking","garden","pet_friendly"]', 3, 'any', 'approved', 1, 178),
(3, 'Budget Bedspace - Poblacion', 'Affordable bedspace for male students near STI College and Kabankalan City schools. Shared bathroom, common area with TV. Weekly laundry service included.', 'bedspace', 800.00, 1200.00, 'Purok 7, Poblacion, Kabankalan City', 'Poblacion', 1, 9.98300000, 122.81200000, '["water","electric","laundry","wifi"]', 6, 'male', 'approved', 0, 89),
(4, 'Cruz Premium Apartments - Ayungon', 'Brand new premium apartments with full aircon, modern kitchen, and beautiful view. For professionals and executives. Monthly water and garbage collection included in rent.', 'apartment', 6000.00, 9000.00, 'Sitio Bagong Pag-asa, Ayungon, Kabankalan City', 'Ayungon', 4, 9.99230000, 122.83150000, '["wifi","aircon","water","electric","parking","kitchen","security","cctv"]', 1, 'any', 'approved', 1, 456),
(4, 'Bagonbon Boarding House for Ladies', 'Safe and secure boarding house exclusively for ladies. Near Kabankalan City hospital. Rules strictly enforced. Curfew at 10PM. Meals optional (extra fee).', 'boarding_house', 1800.00, 2800.00, 'Purok 4, Bagonbon, Kabankalan City', 'Bagonbon', 5, 10.00080000, 122.80830000, '["water","electric","wifi","meals","laundry","cctv"]', 3, 'female', 'approved', 0, 134),
(2, 'Camingawan Bedspace - Female Only', 'Clean, well-maintained bedspace for female students. Shared room for 4. With study table and locker per tenant. Near Kabankalan schools.', 'bedspace', 900.00, 1500.00, 'Blk 2, Camingawan, Kabankalan City', 'Camingawan', 2, 9.97480000, 122.80150000, '["water","electric","wifi","laundry"]', 2, 'female', 'approved', 0, 67),
(3, 'Oringao Modern Studio', 'Newly built studio unit with queen-size bed, flat TV, and mini-ref. Fully furnished option available. Monthly contract, minimum 3 months.', 'studio', 3000.00, 4500.00, 'Sitio Centro, Oringao, Kabankalan City', 'Oringao', 3, 9.96750000, 122.82430000, '["wifi","aircon","water","electric","furnished"]', 1, 'any', 'approved', 1, 203),
(4, 'Ayungon Family Boarding House', 'Large rooms perfect for families. Common sala, kitchen shared by max 3 families. Child-friendly environment. Near Ayungon elementary school.', 'boarding_house', 2500.00, 4000.00, 'Brgy Ayungon, Kabankalan City', 'Ayungon', 4, 9.99180000, 122.83040000, '["water","electric","kitchen","garden","parking"]', 2, 'any', 'approved', 0, 95),
(2, 'Poblacion Center Apartment', 'Strategic location at the heart of Kabankalan City. Walking distance to everything — market, government offices, malls. Studio-type with complete utilities.', 'apartment', 3500.00, 5500.00, 'Purok 1, Poblacion, Kabankalan City', 'Poblacion', 1, 9.98390000, 122.81320000, '["wifi","water","electric","aircon","security"]', 2, 'any', 'approved', 1, 289);

-- =============================================
-- SEED: Listing Images
-- =============================================
INSERT INTO `listing_images` (`listing_id`, `image_path`, `is_primary`, `sort_order`) VALUES
(1, 'https://placehold.co/800x500/1a56db/ffffff?text=Santos+Boarding+House', 1, 1),
(1, 'https://placehold.co/800x500/3b82f6/ffffff?text=Room+Interior', 0, 2),
(1, 'https://placehold.co/800x500/60a5fa/ffffff?text=Common+Area', 0, 3),
(2, 'https://placehold.co/800x500/7c3aed/ffffff?text=Studio+Apartment', 1, 1),
(2, 'https://placehold.co/800x500/8b5cf6/ffffff?text=Kitchen+Area', 0, 2),
(3, 'https://placehold.co/800x500/059669/ffffff?text=Reyes+Apartment', 1, 1),
(3, 'https://placehold.co/800x500/10b981/ffffff?text=Bedroom', 0, 2),
(3, 'https://placehold.co/800x500/34d399/ffffff?text=Garden+View', 0, 3),
(4, 'https://placehold.co/800x500/d97706/ffffff?text=Budget+Bedspace', 1, 1),
(4, 'https://placehold.co/800x500/f59e0b/ffffff?text=Shared+Room', 0, 2),
(5, 'https://placehold.co/800x500/dc2626/ffffff?text=Premium+Apartment', 1, 1),
(5, 'https://placehold.co/800x500/ef4444/ffffff?text=Living+Area', 0, 2),
(5, 'https://placehold.co/800x500/f87171/ffffff?text=Kitchen', 0, 3),
(6, 'https://placehold.co/800x500/0891b2/ffffff?text=Ladies+Boarding', 1, 1),
(6, 'https://placehold.co/800x500/06b6d4/ffffff?text=Common+Room', 0, 2),
(7, 'https://placehold.co/800x500/be185d/ffffff?text=Female+Bedspace', 1, 1),
(8, 'https://placehold.co/800x500/4338ca/ffffff?text=Modern+Studio', 1, 1),
(8, 'https://placehold.co/800x500/6366f1/ffffff?text=Studio+Interior', 0, 2),
(9, 'https://placehold.co/800x500/15803d/ffffff?text=Family+Boarding', 1, 1),
(9, 'https://placehold.co/800x500/16a34a/ffffff?text=Common+Kitchen', 0, 2),
(10, 'https://placehold.co/800x500/1d4ed8/ffffff?text=Center+Apartment', 1, 1),
(10, 'https://placehold.co/800x500/2563eb/ffffff?text=Room+View', 0, 2);

-- =============================================
-- SEED: Inquiries
-- =============================================
INSERT INTO `inquiries` (`listing_id`, `sender_id`, `landlord_id`, `name`, `email`, `phone`, `message`, `move_in_date`, `status`) VALUES
(1, 5, 2, 'Carlos Tan', 'carlos@example.com', '09451234567', 'Hello, I am interested in your boarding house. Is the room still available? I plan to move in next month.', '2025-02-01', 'read'),
(2, 6, 2, 'Lena Gomez', 'lena@example.com', '09561234567', 'Good day! I would like to inquire about the studio apartment. What are the requirements for renting? Can I visit?', '2025-01-15', 'replied'),
(5, 5, 4, 'Carlos Tan', 'carlos@example.com', '09451234567', 'Is the premium apartment still available? We are a couple looking for a nice place. Can we schedule a viewing?', '2025-02-15', 'new'),
(3, NULL, 3, 'Ramon Delos Reyes', 'ramon@email.com', '09671234567', 'Hi, I saw your listing online. Is the 2-bedroom apartment still available for my family of 4?', '2025-01-20', 'new'),
(6, 6, 4, 'Lena Gomez', 'lena@example.com', '09561234567', 'I am interested in the boarding house for ladies. What are the house rules? Is there curfew?', '2025-02-01', 'read');

-- =============================================
-- SEED: Reviews
-- =============================================
INSERT INTO `reviews` (`listing_id`, `user_id`, `rating`, `comment`) VALUES
(1, 5, 5, 'Excellent boarding house! Very clean, safe, and the landlord is very accommodating. Great location near the city center. Highly recommended!'),
(1, 6, 4, 'Good place to stay. Affordable rent and nice neighbors. Wifi could be faster though. Overall satisfied with my stay.'),
(2, 5, 5, 'Love the studio apartment! Modern amenities, clean, and very secure. The landlord responds quickly to maintenance requests.'),
(3, 6, 4, 'Spacious apartment with a beautiful garden. Perfect for our small family. Peaceful neighborhood. Would recommend to families.'),
(5, 5, 5, 'Worth every peso! Premium quality apartment with all amenities. The aircon works perfectly. Very professional landlord.'),
(6, 6, 5, 'Very safe and clean boarding house for ladies. Strict rules but for our own protection. Landlord is like a second mother!'),
(8, 5, 4, 'Nice modern studio. Fully furnished option is a great value. Small but well-designed space. Will renew my contract.'),
(10, 6, 4, 'Great location! Everything is within walking distance. The apartment is clean and well-maintained. Fair price for the location.');

-- =============================================
-- SEED: Favorites
-- =============================================
INSERT INTO `favorites` (`user_id`, `listing_id`) VALUES
(5, 1),
(5, 5),
(5, 2),
(6, 3),
(6, 6),
(6, 8);
