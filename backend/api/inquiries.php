<?php
// backend/api/inquiries.php
require_once __DIR__ . '/../config/helpers.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? 'list';
$id = isset($_GET['id']) ? (int)$_GET['id'] : null;

switch ($action) {
    case 'list':   handleList(); break;
    case 'create': if ($method === 'POST') handleCreate(); else respondError('Method not allowed', 405); break;
    case 'update': if ($method === 'POST') handleUpdate($id); else respondError('Method not allowed', 405); break;
    default: respondError('Invalid action', 404);
}

function handleList() {
    $user = requireAuth();
    $db = getMysqliDB();

    if ($user['role'] === 'tenant') {
        $sql = "SELECT i.*, p.title AS property_title, p.address, u.name AS owner_name, u.phone AS owner_phone,
                (SELECT image_path FROM listing_images pi WHERE pi.listing_id = p.id AND pi.is_primary=1 LIMIT 1) AS property_image
                FROM inquiries i JOIN listings p ON i.listing_id = p.id JOIN users u ON p.user_id = u.id
                WHERE i.sender_id = ? ORDER BY i.created_at DESC";
    } elseif ($user['role'] === 'owner' || $user['role'] === 'landlord') {
        $sql = "SELECT i.*, p.title AS property_title, u.name AS tenant_name, u.phone AS tenant_phone, u.email AS tenant_email,
                (SELECT image_path FROM listing_images pi WHERE pi.listing_id = p.id AND pi.is_primary=1 LIMIT 1) AS property_image
                FROM inquiries i JOIN listings p ON i.listing_id = p.id JOIN users u ON i.sender_id = u.id
                WHERE p.user_id = ? ORDER BY i.created_at DESC";
    } else {
        $sql = "SELECT i.*, p.title AS property_title, u.name AS tenant_name, u2.name AS owner_name
                FROM inquiries i JOIN listings p ON i.listing_id = p.id
                JOIN users u ON i.sender_id = u.id JOIN users u2 ON p.user_id = u2.id ORDER BY i.created_at DESC";
    }

    $stmt = $db->prepare($sql);
    if ($user['role'] !== 'admin') $stmt->bind_param('i', $user['id']);
    $stmt->execute();
    $inquiries = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
    respondSuccess(['inquiries' => $inquiries]);
}

function handleCreate() {
    $user = requireAuth(['tenant']);
    $data = getRequestBody();
    $propertyId = (int)($data['property_id'] ?? 0);
    $message = sanitize($data['message'] ?? '');
    $moveIn = sanitize($data['move_in_date'] ?? '');

    if (!$propertyId) respondError('Listing ID required.');

    $db = getMysqliDB();
    $stmt = $db->prepare("INSERT INTO inquiries (listing_id, sender_id, message, move_in_date) VALUES (?, ?, ?, ?)");
    $moveInVal = $moveIn ?: null;
    $stmt->bind_param('iiss', $propertyId, $user['id'], $message, $moveInVal);
    if (!$stmt->execute()) respondError('Failed to send inquiry.');

    // Notify landlord
    $propStmt = $db->prepare("SELECT p.user_id, p.title, u.name AS owner_name FROM listings p JOIN users u ON u.id = p.user_id WHERE p.id = ?");
    $propStmt->bind_param('i', $propertyId);
    $propStmt->execute();
    $prop = $propStmt->get_result()->fetch_assoc();
    if ($prop) {
        addNotification($prop['user_id'], 'New Inquiry', "You have a new inquiry for '{$prop['title']}'.", 'inquiry');
    }

    respondSuccess(['inquiry_id' => $db->insert_id], 'Inquiry sent successfully!');
}

function handleUpdate($id) {
    if (!$id) respondError('Inquiry ID required.');
    $user = requireAuth(['landlord', 'owner', 'admin']);
    $data = getRequestBody();
    $status = sanitize($data['status'] ?? '');

    // listings schema uses 'new', 'read', 'replied' for inquiries status
    $validStatus = ['new', 'read', 'replied'];
    if (!in_array($status, $validStatus)) {
        // Map legacy status if needed
        if ($status === 'pending') $status = 'new';
        elseif ($status === 'viewed') $status = 'read';
        elseif ($status === 'accepted') $status = 'replied';
        else respondError('Invalid status.');
    }

    $db = getMysqliDB();
    $stmt = $db->prepare("UPDATE inquiries SET status = ? WHERE id = ?");
    $stmt->bind_param('si', $status, $id);
    $stmt->execute();

    // Notify tenant
    $inqStmt = $db->prepare("SELECT i.sender_id, p.title FROM inquiries i JOIN listings p ON i.listing_id = p.id WHERE i.id = ?");
    $inqStmt->bind_param('i', $id);
    $inqStmt->execute();
    $inq = $inqStmt->get_result()->fetch_assoc();
    if ($inq) {
        addNotification($inq['sender_id'], 'Inquiry Update', "Your inquiry for '{$inq['title']}' has been updated to $status.", 'inquiry');
    }

    respondSuccess([], 'Inquiry updated.');
}
