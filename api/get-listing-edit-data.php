<?php
// api/get-listing-edit-data.php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Credentials: true');

require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/functions.php';

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'Unauthorized']);
    exit();
}

$userId = $_SESSION['user_id'];
$listingId = (int)($_GET['id'] ?? 0);
$db = getDB();

if (!$listingId) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Missing listing ID']);
    exit();
}

try {
    // Get listing details
    $stmt = $db->prepare("SELECT * FROM listings WHERE id = ? AND user_id = ?");
    $stmt->execute([$listingId, $userId]);
    $listing = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$listing) {
        http_response_code(404);
        echo json_encode(['success' => false, 'error' => 'Listing not found or unauthorized']);
        exit();
    }

    // Get amenities
    $stmt = $db->prepare("SELECT amenity_id FROM listing_amenities WHERE listing_id = ?");
    $stmt->execute([$listingId]);
    $amenities = $stmt->fetchAll(PDO::FETCH_COLUMN);
    $listing['amenities'] = $amenities;

    // Get images
    $stmt = $db->prepare("SELECT id, image_path, is_primary FROM listing_images WHERE listing_id = ? ORDER BY is_primary DESC, created_at ASC");
    $stmt->execute([$listingId]);
    $images = $stmt->fetchAll(PDO::FETCH_ASSOC);
    $listing['images'] = $images;

    // Get barangays for the dropdown
    $stmt = $db->query("SELECT id, name FROM barangays ORDER BY name ASC");
    $barangays = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode(['success' => true, 'listing' => $listing, 'barangays' => $barangays]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
