<?php
// api/get-new-inquiry-count.php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Credentials: true');

require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/functions.php';

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'error' => 'Unauthorized']);
    exit;
}

$userId = $_SESSION['user_id'];
$db = getDB();

try {
    // Count new inquiries where the user is the landlord
    $stmt = $db->prepare("SELECT COUNT(*) as count FROM inquiries WHERE landlord_id = ? AND status = 'new'");
    $stmt->execute([$userId]);
    $result = $stmt->fetch();

    echo json_encode([
        'success' => true,
        'count' => (int)$result['count']
    ]);
} catch (Exception $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
