<?php
// api/get-listing-edit-data.php
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
header('Access-Control-Allow-Origin: ' . ($origin ?: '*'));
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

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
    // Get listing details directly
    $stmt = $db->prepare("SELECT * FROM listings WHERE id = ? AND user_id = ?");
    $stmt->execute([$listingId, $userId]);
    $listing = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$listing) {
        http_response_code(404);
        echo json_encode(['success' => false, 'error' => 'Listing not found or unauthorized']);
        exit();
    }

    // Process amenities
    if (isset($listing['amenities']) && is_string($listing['amenities'])) {
        $listing['amenities'] = json_decode($listing['amenities'], true) ?? [];
    }

    // Get images
    $stmt = $db->prepare("SELECT id, image_path, is_primary FROM listing_images WHERE listing_id = ? ORDER BY is_primary DESC, id ASC");
    $stmt->execute([$listingId]);
    $images = $stmt->fetchAll(PDO::FETCH_ASSOC);
    $listing['images'] = $images;

    // Get barangays for the dropdown
    $stmt = $db->query("SELECT id, name FROM barangays ORDER BY name ASC");
    $barangays = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true, 
        'listing' => $listing, 
        'images' => $images,
        'barangays' => $barangays
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
