-- KAB-Home SPA Schema (System 2)
-- Additional tables for the backend/api/ SPA system
-- Run AFTER importing database/kabhome.sql

USE kabhome;

-- =============================================
-- ALTER users table for SPA compatibility
-- =============================================
-- Add columns needed by the SPA system
ALTER TABLE `users` ADD COLUMN IF NOT EXISTS `fullname` VARCHAR(100) NOT NULL DEFAULT '' AFTER `id`;
ALTER TABLE `users` ADD COLUMN IF NOT EXISTS `is_active` TINYINT(1) NOT NULL DEFAULT 1 AFTER `is_verified`;
ALTER TABLE `users` ADD COLUMN IF NOT EXISTS `is_banned` TINYINT(1) NOT NULL DEFAULT 0 AFTER `is_active`;

-- Copy name to fullname for compatibility
UPDATE `users` SET `fullname` = `name` WHERE `fullname` = '';

-- Add role 'owner' as alias for 'landlord'
-- (We keep 'landlord' as the canonical value; the SPA API maps 'owner' <-> 'landlord')

-- =============================================
-- TABLE: properties (SPA alias for listings)
-- This view maps the listings table to the SPA's expected schema
-- =============================================
DROP VIEW IF EXISTS `properties`;
CREATE VIEW `properties` AS
SELECT
    l.id,
    l.user_id AS owner_id,
    l.title,
    l.description,
    l.type,
    l.address,
    l.barangay_id,
    l.latitude AS lat,
    l.longitude AS lng,
    l.price_min AS price,
    'monthly' AS price_period,
    1 AS bedrooms,
    1 AS bathrooms,
    l.available_slots AS max_occupants,
    l.amenities,
    l.address AS rules,
    l.status,
    CASE WHEN l.status = 'approved' THEN 1 ELSE 0 END AS is_approved,
    l.is_featured,
    l.views,
    l.created_at,
    l.updated_at
FROM listings l;

-- =============================================
-- TABLE: property_images (SPA alias for listing_images)
-- =============================================
DROP VIEW IF EXISTS `property_images`;
CREATE VIEW `property_images` AS
SELECT
    li.id,
    li.listing_id AS property_id,
    li.image_path AS image_url,
    li.is_primary,
    li.sort_order
FROM listing_images li;

-- =============================================
-- TABLE: saved_properties (SPA favorites alias)
-- =============================================
DROP VIEW IF EXISTS `saved_properties`;
CREATE VIEW `saved_properties` AS
SELECT
    f.id,
    f.user_id AS tenant_id,
    f.listing_id AS property_id,
    f.created_at
FROM favorites f;

-- =============================================
-- TABLE: notifications (new for SPA)
-- =============================================
CREATE TABLE IF NOT EXISTS `notifications` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NOT NULL,
  `title` VARCHAR(200) NOT NULL,
  `message` TEXT NOT NULL,
  `type` VARCHAR(50) NOT NULL DEFAULT 'system',
  `is_read` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_is_read` (`is_read`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- Update inquiries table for SPA compatibility
-- Add sender_id FK if missing
-- =============================================
-- Check if sender_id column exists (it should from main schema)
-- The SPA uses landlord_id which maps to user_id of the listing owner
