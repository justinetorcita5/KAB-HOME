<?php
// backend/api/users.php
require_once __DIR__ . '/../config/helpers.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? 'list';

switch ($action) {
    case 'list':          handleList(); break;
    case 'update':        if ($method === 'POST') handleUpdate(); else respondError('Method not allowed', 405); break;
    case 'toggle':        handleToggle((int)($_GET['id'] ?? 0)); break;
    case 'toggle_status': handleToggle((int)($_GET['id'] ?? 0)); break;
    case 'notifications': handleNotifications(); break;
    case 'read_notif':    handleReadNotif(); break;
    case 'dashboard':     handleDashboard(); break;
    default: respondError('Invalid action', 404);
}

function handleList() {
    $user = requireAuth(['admin']);
    $db = getMysqliDB();
    $role = sanitize($_GET['role'] ?? '');
    $sql = "SELECT id, name, email, phone, role, is_verified, is_banned, created_at FROM users";
    if ($role) {
        $sql .= " WHERE role = ?";
        $stmt = $db->prepare($sql);
        $stmt->bind_param('s', $role);
        $stmt->execute();
        $users = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
    } else {
        $sql .= " ORDER BY created_at DESC";
        $users = $db->query($sql)->fetch_all(MYSQLI_ASSOC);
    }
    
    // Add is_active for frontend compatibility
    foreach ($users as &$u) {
        $u['is_active'] = !$u['is_banned'];
    }
    
    respondSuccess(['users' => $users]);
}

function handleUpdate() {
    $user = requireAuth();
    $data = getRequestBody();
    $db = getMysqliDB();

    $fields = [];
    $params = [];
    $types = '';

    if (!empty($data['fullname'])) { $fields[] = "name = ?"; $params[] = sanitize($data['fullname']); $types .= 's'; }
    if (!empty($data['phone'])) { $fields[] = "phone = ?"; $params[] = sanitize($data['phone']); $types .= 's'; }
    if (!empty($data['password'])) {
        if (strlen($data['password']) < 6) respondError('Password must be at least 6 characters.');
        $fields[] = "password = ?";
        $params[] = password_hash($data['password'], PASSWORD_DEFAULT);
        $types .= 's';
    }

    if (empty($fields)) respondError('No fields to update.');

    $params[] = $user['id'];
    $types .= 'i';
    $stmt = $db->prepare("UPDATE users SET " . implode(', ', $fields) . " WHERE id = ?");
    $stmt->bind_param($types, ...$params);
    $stmt->execute();

    respondSuccess([], 'Profile updated.');
}

function handleToggle($id) {
    if (!$id && $_SERVER['REQUEST_METHOD'] === 'POST') {
        $data = getRequestBody();
        $id = $data['user_id'] ?? $data['id'] ?? null;
    }
    if (!$id) respondError('User ID required.');
    requireAuth(['admin']);
    $db = getMysqliDB();
    $stmt = $db->prepare("UPDATE users SET is_banned = NOT is_banned WHERE id = ?");
    $stmt->bind_param('i', $id);
    $stmt->execute();
    respondSuccess([], 'User status toggled.');
}

function handleNotifications() {
    $user = requireAuth();
    $db = getMysqliDB();
    $stmt = $db->prepare("SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 20");
    $stmt->bind_param('i', $user['id']);
    $stmt->execute();
    $notifs = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

    $unread = count(array_filter($notifs, fn($n) => !$n['is_read']));

    respondSuccess(['notifications' => $notifs, 'unread' => $unread]);
}

function handleReadNotif() {
    $user = requireAuth();
    $db = getMysqliDB();
    $stmt = $db->prepare("UPDATE notifications SET is_read = 1 WHERE user_id = ?");
    $stmt->bind_param('i', $user['id']);
    $stmt->execute();
    respondSuccess([], 'Notifications marked as read.');
}

function handleDashboard() {
    $user = requireAuth();
    $db = getDB();
    $stats = [];

    if ($user['role'] === 'admin') {
        $stats['total_users'] = $db->query("SELECT COUNT(*) as c FROM users WHERE role != 'admin'")->fetch_assoc()['c'];
        $stats['total_owners'] = $db->query("SELECT COUNT(*) as c FROM users WHERE role = 'landlord'")->fetch_assoc()['c'];
        $stats['total_tenants'] = $db->query("SELECT COUNT(*) as c FROM users WHERE role = 'tenant'")->fetch_assoc()['c'];
        $stats['total_properties'] = $db->query("SELECT COUNT(*) as c FROM properties")->fetch_assoc()['c'];
        $stats['pending_properties'] = $db->query("SELECT COUNT(*) as c FROM properties WHERE is_approved = 0")->fetch_assoc()['c'];
        $stats['available_properties'] = $db->query("SELECT COUNT(*) as c FROM properties WHERE status = 'available'")->fetch_assoc()['c'];
        $stats['total_inquiries'] = $db->query("SELECT COUNT(*) as c FROM inquiries")->fetch_assoc()['c'];
        $stats['recent_properties'] = $db->query("SELECT p.*, u.name AS owner_name FROM properties p JOIN users u ON p.owner_id = u.id ORDER BY p.created_at DESC LIMIT 5")->fetch_all(MYSQLI_ASSOC);
    } elseif ($user['role'] === 'owner' || $user['role'] === 'landlord') {
        $uid = $user['id'];
        $stmt = $db->prepare("SELECT COUNT(*) as c FROM properties WHERE owner_id = ?");
        $stmt->bind_param('i', $uid); $stmt->execute();
        $stats['my_properties'] = $stmt->get_result()->fetch_assoc()['c'];
        $stmt = $db->prepare("SELECT COUNT(*) as c FROM properties WHERE owner_id = ? AND status = 'available'");
        $stmt->bind_param('i', $uid); $stmt->execute();
        $stats['available'] = $stmt->get_result()->fetch_assoc()['c'];
        $stmt = $db->prepare("SELECT COUNT(*) as c FROM properties WHERE owner_id = ? AND status = 'occupied'");
        $stmt->bind_param('i', $uid); $stmt->execute();
        $stats['occupied'] = $stmt->get_result()->fetch_assoc()['c'];
        $stmt = $db->prepare("SELECT COUNT(*) as c FROM inquiries i JOIN properties p ON i.listing_id = p.id WHERE p.owner_id = ? AND i.status = 'pending'");
        $stmt->bind_param('i', $uid); $stmt->execute();
        $stats['pending_inquiries'] = $stmt->get_result()->fetch_assoc()['c'];
        $stmt = $db->prepare("SELECT SUM(views) as s FROM properties WHERE owner_id = ?");
        $stmt->bind_param('i', $uid); $stmt->execute();
        $stats['total_views'] = $stmt->get_result()->fetch_assoc()['s'] ?? 0;
    } else {
        $uid = $user['id'];
        $stmt = $db->prepare("SELECT COUNT(*) as c FROM inquiries WHERE sender_id = ?");
        $stmt->bind_param('i', $uid); $stmt->execute();
        $stats['my_inquiries'] = $stmt->get_result()->fetch_assoc()['c'];
        $stmt = $db->prepare("SELECT COUNT(*) as c FROM saved_properties WHERE tenant_id = ?");
        $stmt->bind_param('i', $uid); $stmt->execute();
        $stats['saved_properties'] = $stmt->get_result()->fetch_assoc()['c'];
        $stmt = $db->prepare("SELECT COUNT(*) as c FROM inquiries WHERE sender_id = ? AND status = 'accepted'");
        $stmt->bind_param('i', $uid); $stmt->execute();
        $stats['accepted'] = $stmt->get_result()->fetch_assoc()['c'];
    }

    respondSuccess(['stats' => $stats]);
}
