<?php
// api/get-inquiries.php - Flexible inquiry getter for both tenants and landlords
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
header('Access-Control-Allow-Origin: ' . ($origin ?: '*'));
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json');

require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/functions.php';

session_start();
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'Unauthorized']);
    exit();
}

$userId = $_SESSION['user_id'];
$role = $_SESSION['user_role'] ?? 'tenant';
$db = getDB();

$statusFilter = trim($_GET['status'] ?? '');

// If user is landlord, show inquiries received. If tenant, show inquiries sent.
if ($role === 'landlord' || $role === 'admin') {
    $where = ["i.landlord_id = ?"];
} else {
    $where = ["i.sender_id = ?"];
}
$params = [$userId];

if ($statusFilter) {
    $where[] = "i.status = ?";
    $params[] = $statusFilter;
}

try {
    $stmt = $db->prepare("
        SELECT i.*, l.title as listing_title, l.id as listing_id,
               (SELECT image_path FROM listing_images WHERE listing_id = l.id AND is_primary = 1 LIMIT 1) as primary_image
        FROM inquiries i
        JOIN listings l ON i.listing_id = l.id
        WHERE " . implode(' AND ', $where) . "
        ORDER BY i.created_at DESC
    ");
    $stmt->execute($params);
    $inquiries = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode(['success' => true, 'inquiries' => $inquiries]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
