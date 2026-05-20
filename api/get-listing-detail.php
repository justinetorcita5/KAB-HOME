<?php
// api/get-listing-detail.php - Get detailed information for a single listing
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
header('Access-Control-Allow-Origin: ' . ($origin ?: '*'));
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json');

require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/functions.php';

$db = getDB();

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}
$currentUserId = $_SESSION['user_id'] ?? 0;

$id = (int)($_GET['id'] ?? 0);

if ($id <= 0) {
    echo json_encode([
        'success' => false, 
        'message' => 'Invalid listing ID',
        'debug_id' => $_GET['id'] ?? 'null'
    ]);
    exit;
}

// Increment views
try {
    $db->prepare("UPDATE listings SET views = views + 1 WHERE id = ?")->execute([$id]);
} catch (Exception $e) {
    // Ignore view increment errors
}

// Get listing details - Use LEFT JOIN to be more robust
$stmt = $db->prepare("
    SELECT l.*, u.name as landlord_name, u.phone as landlord_phone, u.is_verified as landlord_verified, u.created_at as landlord_joined,
           (SELECT COUNT(*) FROM favorites WHERE user_id = ? AND listing_id = l.id) as is_favorited
    FROM listings l
    LEFT JOIN users u ON l.user_id = u.id
    WHERE l.id = ?
");
$stmt->execute([$currentUserId, $id]);
$listing = $stmt->fetch();

if (!$listing) {
    echo json_encode([
        'success' => false, 
        'message' => 'Listing not found in database',
        'received_id' => $id
    ]);
    exit;
}

// Check status separately to give better error
if ($listing['status'] !== 'approved') {
    echo json_encode([
        'success' => false, 
        'message' => 'This listing is pending approval',
        'status' => $listing['status']
    ]);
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
