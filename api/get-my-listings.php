<?php
// api/get-my-listings.php
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
header('Access-Control-Allow-Origin: ' . ($origin ?: '*'));
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json');

require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/functions.php';

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'Unauthorized']);
    exit();
}

$userId = $_SESSION['user_id'];
$db = getDB();

$statusFilter = trim($_GET['status'] ?? '');
$where = ["user_id = ?"];
$params = [$userId];

if ($statusFilter) {
    $where[] = "status = ?";
    $params[] = $statusFilter;
}

try {
    $stmt = $db->prepare("
        SELECT l.*, 
        (SELECT image_path FROM listing_images li WHERE li.listing_id = l.id AND li.is_primary=1 LIMIT 1) as primary_image
        FROM listings l 
        WHERE " . implode(' AND ', $where) . " 
        ORDER BY l.created_at DESC
    ");
    $stmt->execute($params);
    $listings = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode(['success' => true, 'listings' => $listings]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
