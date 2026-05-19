<?php
// api/manage-inquiry-action.php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/functions.php';

session_start();
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'Unauthorized']);
    exit();
}

$userId = $_SESSION['user_id'];
$db = getDB();

$data = json_decode(file_get_contents('php://input'), true);
$action = $data['action'] ?? '';
$inquiryId = (int)($data['inquiry_id'] ?? 0);

if (!$inquiryId || !$action) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Missing inquiry_id or action']);
    exit();
}

try {
    // Verify ownership (landlord)
    $stmt = $db->prepare("SELECT id FROM inquiries WHERE id = ? AND landlord_id = ?");
    $stmt->execute([$inquiryId, $userId]);
    if (!$stmt->fetch()) {
        http_response_code(403);
        echo json_encode(['success' => false, 'error' => 'Unauthorized access to inquiry']);
        exit();
    }

    if (in_array($action, ['read', 'replied', 'new'])) {
        $db->prepare("UPDATE inquiries SET status = ? WHERE id = ? AND landlord_id = ?")->execute([$action, $inquiryId, $userId]);
        $message = "Inquiry marked as $action.";
    } else {
        throw new Exception('Invalid action');
    }

    echo json_encode(['success' => true, 'message' => $message]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
