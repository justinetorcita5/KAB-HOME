<?php
// api/get-listing-detail.php - Get detailed information for a single listing
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
header('Access-Control-Allow-Origin: ' . ($origin ?: '*'));
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json');

require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/functions.php';

$db = getDB();

session_start();
$currentUserId = $_SESSION['user_id'] ?? 0;

$id = (int)($_GET['id'] ?? 0);

if ($id <= 0) {
    echo json_encode(['success' => false, 'message' => 'Invalid listing ID']);
    exit;
}

// Increment views
$db->prepare("UPDATE listings SET views = views + 1 WHERE id = ?")->execute([$id]);

// Get listing details
$stmt = $db->prepare("
    SELECT l.*, u.name as landlord_name, u.phone as landlord_phone, u.is_verified as landlord_verified,
           (SELECT COUNT(*) FROM favorites WHERE user_id = ? AND listing_id = l.id) as is_favorited
    FROM listings l
    JOIN users u ON l.user_id = u.id
    WHERE l.id = ? AND l.status = 'approved'
");
$stmt->execute([$currentUserId, $id]);
$listing = $stmt->fetch();

if (!$listing) {
    echo json_encode(['success' => false, 'message' => 'Listing not found']);
    exit;
}

// Get images
$stmt = $db->prepare("SELECT image_path, is_primary FROM listing_images WHERE listing_id = ? ORDER BY is_primary DESC, sort_order ASC");
$stmt->execute([$id]);
$images = $stmt->fetchAll(PDO::FETCH_ASSOC);

$formattedImages = array_map(function($img) {
    return $img['image_path'];
}, $images);

// Format data
$listing['amenities'] = json_decode($listing['amenities'], true) ?? [];
$listing['images'] = $formattedImages;

echo json_encode([
    'success' => true,
    'listing' => $listing
]);
