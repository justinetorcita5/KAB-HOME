<?php
// backend/config/helpers.php

// ======= SESSION MUST START BEFORE ANY OUTPUT =======
if (session_status() === PHP_SESSION_NONE) {
    session_set_cookie_params([
        'lifetime' => 86400,      // 1 day
        'path'     => '/',
        'secure'   => false,      // set true on HTTPS
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

require_once __DIR__ . '/database.php';

// ======= CORS — must allow credentials, cannot use wildcard with credentials =======
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

// If Origin is present, use it. If not (like mobile apps), 
// we still need to provide a value that isn't '*' if we want credentials to work in some environments.
// However, most mobile environments don't enforce CORS as strictly as browsers.
if ($origin) {
    header('Access-Control-Allow-Origin: ' . $origin);
} else {
    header('Access-Control-Allow-Origin: *');
}

header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// ======= RESPONSE HELPERS =======
function respond($data, $code = 200) {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit();
}

function respondError($message, $code = 400) {
    respond(['success' => false, 'error' => $message], $code);
}

function respondSuccess($data = [], $message = 'Success') {
    respond(array_merge(['success' => true, 'message' => $message], $data));
}

// ======= REQUEST BODY =======
function getRequestBody() {
    $input = file_get_contents('php://input');
    if (!empty($input)) {
        $decoded = json_decode($input, true);
        if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
            return $decoded;
        }
    }
    // Fallback to POST data
    return !empty($_POST) ? $_POST : [];
}

// ======= AUTH =======
function requireAuth($roles = []) {
    if (!isset($_SESSION['user_id'])) {
        respondError('Unauthorized. Please login.', 401);
    }
    if (!empty($roles) && !in_array($_SESSION['user_role'], $roles)) {
        respondError('Forbidden. Insufficient permissions.', 403);
    }
    return [
        'id'    => $_SESSION['user_id'],
        'role'  => $_SESSION['user_role'],
        'email' => $_SESSION['user_email'],
    ];
}

// ======= SANITIZE =======
function sanitize($value) {
    return htmlspecialchars(strip_tags(trim((string)$value)), ENT_QUOTES, 'UTF-8');
}

// ======= NOTIFICATIONS =======
function addNotification($userId, $title, $message, $type = 'system') {
    $db = getMysqliDB();
    $stmt = $db->prepare(
        "INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)"
    );
    $stmt->bind_param('isss', $userId, $title, $message, $type);
    $stmt->execute();
}
