<?php
// api/manage-inquiry-action.php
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
$userRole = $_SESSION['user_role'] ?? '';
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
    // Verify ownership
    $stmt = $db->prepare("SELECT sender_id, landlord_id FROM inquiries WHERE id = ?");
    $stmt->execute([$inquiryId]);
    $inquiry = $stmt->fetch();

    if (!$inquiry) {
        http_response_code(404);
        echo json_encode(['success' => false, 'error' => 'Inquiry not found']);
        exit();
    }

    $isOwner = ($inquiry['landlord_id'] == $userId);
    $isSender = ($inquiry['sender_id'] == $userId);
    $isAdmin = ($userRole === 'admin');

    if (!$isOwner && !$isSender && !$isAdmin) {
        http_response_code(403);
        echo json_encode(['success' => false, 'error' => 'Unauthorized access to inquiry']);
        exit();
    }

    if ($action === 'delete') {
        $db->prepare("DELETE FROM inquiries WHERE id = ?")->execute([$inquiryId]);
        $message = "Inquiry deleted successfully.";
    } elseif ($action === 'reply') {
        if (!$isOwner && !$isAdmin) {
            throw new Exception('Only landlords or admins can reply to inquiries');
        }
        $replyText = trim($data['reply'] ?? '');
        if (empty($replyText)) {
            throw new Exception('Reply message cannot be empty');
        }
        
        $stmt = $db->prepare("UPDATE inquiries SET reply = ?, status = 'replied', replied_at = CURRENT_TIMESTAMP WHERE id = ?");
        $stmt->execute([$replyText, $inquiryId]);
        $message = "Reply sent successfully.";
    } elseif (in_array($action, ['read', 'replied', 'new'])) {
        if (!$isOwner && !$isAdmin) {
            throw new Exception('Only landlords or admins can change inquiry status');
        }
        $db->prepare("UPDATE inquiries SET status = ? WHERE id = ?")->execute([$action, $inquiryId]);
        $message = "Inquiry marked as $action.";
    } else {
        throw new Exception('Invalid action');
    }

    echo json_encode(['success' => true, 'message' => $message]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
