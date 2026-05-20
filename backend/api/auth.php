<?php
// backend/api/auth.php

require_once __DIR__ . '/../config/helpers.php';
require_once __DIR__ . '/../../includes/auth.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

switch ($action) {
    case 'login':
        if ($method !== 'POST') respondError('Method not allowed', 405);
        handleLogin();
        break;
    case 'register':
        if ($method !== 'POST') respondError('Method not allowed', 405);
        handleRegister();
        break;
    case 'logout':
        handleLogout();
        break;
    case 'me':
        handleMe();
        break;
    default:
        respondError('Invalid action', 404);
}

// ======= LOGIN =======
function handleLogin() {
    $data     = getRequestBody();
    $email    = sanitize($data['email']    ?? '');
    $password = trim($data['password']     ?? '');

    if (empty($email) || empty($password)) {
        respondError('Email and password are required.');
    }

    $db   = getMysqliDB();
    $stmt = $db->prepare(
        "SELECT id, name, email, password, role, avatar, is_verified, is_banned, created_at
         FROM users WHERE email = ? LIMIT 1"
    );
    $stmt->bind_param('s', $email);
    $stmt->execute();
    $user = $stmt->get_result()->fetch_assoc();

    if (!$user) {
        respondError('Invalid email or password.');
    }

    if (!password_verify($password, $user['password'])) {
        respondError('Invalid email or password.');
    }

    if ($user['is_banned']) {
        respondError('Your account has been banned. Please contact support.');
    }

    // Map landlord role to owner for SPA compatibility
    $spaRole = $user['role'] === 'landlord' ? 'owner' : $user['role'];

    // Regenerate session ID for security
    session_regenerate_id(true);

    $_SESSION['user_id']       = $user['id'];
    $_SESSION['user_name']     = $user['name'];
    $_SESSION['user_role']     = $user['role']; // Use canonical role for PHP
    $_SESSION['user_email']    = $user['email'];
    $_SESSION['user_verified'] = (int)$user['is_verified'];

    $responseData = [
        'id'       => (int)$user['id'],
        'fullname' => $user['name'],
        'email'    => $user['email'],
        'role'     => $spaRole,
        'phone'    => null,
        'avatar'   => $user['avatar'],
        'is_verified' => (bool)$user['is_verified'],
        'is_active'   => !$user['is_banned'],
        'created_at'  => $user['created_at'],
        'csrf_token'  => generateCSRF()
    ];

    respondSuccess(['user' => $responseData], 'Login successful.');
}

// ======= REGISTER =======
function handleRegister() {
    $data     = getRequestBody();
    // Accept both fullname (new) or name (old) for compatibility
    $fullname = sanitize($data['fullname'] ?? $data['name'] ?? '');
    $email    = sanitize($data['email']    ?? '');
    $password = trim($data['password']     ?? '');
    $phone    = sanitize($data['phone']    ?? '');
    // Map 'owner' role from SPA to 'landlord' for DB
    $rawRole  = $data['role'] ?? 'tenant';
    $role     = $rawRole === 'owner' ? 'landlord' : ($rawRole === 'landlord' ? 'landlord' : 'tenant');

    if (empty($fullname) || empty($email) || empty($password)) {
        respondError('Full name, email, and password are required.');
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        respondError('Invalid email address.');
    }

    if (strlen($password) < 6) {
        respondError('Password must be at least 6 characters.');
    }

    $db    = getMysqliDB();
    $check = $db->prepare("SELECT id FROM users WHERE email = ? LIMIT 1");
    $check->bind_param('s', $email);
    $check->execute();
    if ($check->get_result()->num_rows > 0) {
        respondError('This email is already registered. Please login instead.');
    }

    $hashed = password_hash($password, PASSWORD_BCRYPT);
    
    // Match actual database schema: id, name, fullname, email, password, phone, role, is_verified, is_banned, avatar
    // Ensure all required fields have values or defaults
    $stmt   = $db->prepare(
        "INSERT INTO users (name, fullname, email, password, phone, role, is_verified, is_banned, avatar)
         VALUES (?, ?, ?, ?, ?, ?, 1, 0, '')"
    );
    $stmt->bind_param('ssssss', $fullname, $fullname, $email, $hashed, $phone, $role);

    if (!$stmt->execute()) {
        respondError('Registration failed: ' . $db->error);
    }

    $userId = $db->insert_id;

    // Map landlord role to owner for SPA compatibility
    $spaRole = $role === 'landlord' ? 'owner' : $role;

    // Regenerate session ID for security
    session_regenerate_id(true);

    $_SESSION['user_id']       = $userId;
    $_SESSION['user_name']     = $fullname;
    $_SESSION['user_role']     = $role; // Use canonical role for PHP
    $_SESSION['user_email']    = $email;
    $_SESSION['user_verified'] = 1;

    respondSuccess([
        'user' => [
            'id'       => $userId,
            'fullname' => $fullname,
            'email'    => $email,
            'role'     => $spaRole,
            'phone'    => $phone,
            'avatar'   => null,
            'is_verified' => true,
            'is_active'   => true,
            'created_at'  => date('c'),
            'csrf_token'  => generateCSRF()
        ]
    ], 'Registration successful. Welcome to KAB-HOME!');
}

// ======= LOGOUT =======
function handleLogout() {
    // Clear session data
    $_SESSION = [];

    // Destroy session cookie
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(
            session_name(), '', time() - 42000,
            $params['path'], $params['domain'],
            $params['secure'], $params['httponly']
        );
    }

    session_destroy();
    respondSuccess([], 'Logged out successfully.');
}

// ======= ME (check current session) =======
function handleMe() {
    if (!isset($_SESSION['user_id'])) {
        respondError('Not authenticated.', 401);
    }

    $db   = getMysqliDB();
    $id   = $_SESSION['user_id'];
    
    // Select based on actual schema: id, name, email, phone, role, avatar, is_verified, is_banned, created_at
    $stmt = $db->prepare(
        "SELECT id, name, email, phone, role, avatar, is_verified, is_banned, created_at
         FROM users WHERE id = ? AND is_banned = 0 LIMIT 1"
    );
    
    $stmt->bind_param('i', $id);
    $stmt->execute();
    $data = $stmt->get_result()->fetch_assoc();

    if (!$data) {
        // User deleted or deactivated — clear session
        session_destroy();
        respondError('Session invalid. Please login again.', 401);
    }

    // Map fields for SPA compatibility
    $data['fullname'] = $data['name'];
    $data['is_active'] = !$data['is_banned'];
    $data['csrf_token'] = generateCSRF();

    respondSuccess(['user' => $data]);
}
