<?php
// backend/api/upload.php
require_once __DIR__ . '/../config/helpers.php';

$user = requireAuth(['owner', 'admin', 'landlord']);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') respondError('Method not allowed', 405);
if (empty($_FILES['image'])) respondError('No image file provided.');

$file = $_FILES['image'];
$allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
$maxSize = 5 * 1024 * 1024; // 5MB

if (!in_array($file['type'], $allowedTypes)) respondError('Invalid file type. Allowed: JPG, PNG, WEBP, GIF.');
if ($file['size'] > $maxSize) respondError('File too large. Max 5MB.');

$uploadDir = __DIR__ . '/../../assets/uploads/';
if (!is_dir($uploadDir)) mkdir($uploadDir, 0755, true);

$ext = pathinfo($file['name'], PATHINFO_EXTENSION);
$filename = uniqid('prop_', true) . '.' . $ext;
$targetPath = $uploadDir . $filename;

if (!move_uploaded_file($file['tmp_name'], $targetPath)) {
    respondError('Failed to upload file.');
}

$url = '/kab-home-109-project-final/assets/uploads/' . $filename;
respondSuccess(['url' => $url, 'filename' => $filename], 'Image uploaded successfully.');
