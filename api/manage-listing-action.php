<?php
// api/manage-listing-action.php
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
header('Access-Control-Allow-Origin: ' . ($origin ?: '*'));
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json');
header('Access-Control-Allow-Methods: POST, OPTIONS');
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
$db = getDB();

$data = json_decode(file_get_contents('php://input'), true);
$action = $data['action'] ?? '';
$listingId = (int)($data['listing_id'] ?? 0);

if (!$listingId || !$action) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Missing listing_id or action']);
    exit();
}

try {
    // Verify ownership
    $stmt = $db->prepare("SELECT id FROM listings WHERE id = ? AND user_id = ?");
    $stmt->execute([$listingId, $userId]);
    if (!$stmt->fetch()) {
        http_response_code(403);
        echo json_encode(['success' => false, 'error' => 'Unauthorized access to listing']);
        exit();
    }

    if ($action === 'delete') {
        $db->prepare("DELETE FROM listings WHERE id = ? AND user_id = ?")->execute([$listingId, $userId]);
        $message = 'Listing deleted successfully.';
    } elseif ($action === 'archive') {
        $db->prepare("UPDATE listings SET status = 'archived' WHERE id = ? AND user_id = ?")->execute([$listingId, $userId]);
        $message = 'Listing archived.';
    } elseif ($action === 'restore') {
        $db->prepare("UPDATE listings SET status = 'pending' WHERE id = ? AND user_id = ?")->execute([$listingId, $userId]);
        $message = 'Listing restored to pending.';
    } else {
        throw new Exception('Invalid action');
    }

    echo json_encode(['success' => true, 'message' => $message]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
