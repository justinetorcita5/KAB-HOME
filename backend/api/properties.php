<?php
// backend/api/properties.php

require_once __DIR__ . '/../config/helpers.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? 'list';
$id = isset($_GET['id']) ? (int)$_GET['id'] : null;

switch ($action) {
    case 'list':     handleList(); break;
    case 'detail':   handleDetail($id); break;
    case 'create':   if ($method === 'POST') handleCreate(); else respondError('Method not allowed', 405); break;
    case 'update':   if ($method === 'POST' || $method === 'PUT') handleUpdate($id); else respondError('Method not allowed', 405); break;
    case 'delete':   if ($method === 'DELETE' || $method === 'POST') handleDelete($id); else respondError('Method not allowed', 405); break;
    case 'mine':     handleMine(); break;
    case 'list_all': handleListAll(); break;
    case 'approve':  handleApprove($id); break;
    case 'reject':   handleReject($id); break;
    case 'barangays': handleBarangays(); break;
    case 'save':     handleSave($id); break;
    case 'saved':    handleSaved(); break;
    case 'featured': handleFeatured(); break;
    default:         respondError('Invalid action', 404);
}

function buildPropertySelect() {
    return "SELECT p.*, u.name AS owner_name, u.phone AS owner_phone, u.email AS owner_email,
            b.name AS barangay_name,
            (SELECT image_path FROM listing_images li WHERE li.listing_id = p.id AND li.is_primary = 1 LIMIT 1) AS primary_image,
            (SELECT AVG(rating) FROM reviews r WHERE r.listing_id = p.id) AS avg_rating,
            (SELECT COUNT(*) FROM reviews r WHERE r.listing_id = p.id) AS review_count
            FROM listings p
            LEFT JOIN users u ON p.user_id = u.id
            LEFT JOIN barangays b ON p.barangay_id = b.id";
}

function handleList() {
    $db = getMysqliDB();
    $where = ["p.status = 'approved'"];
    $params = [];
    $types = '';

    if (!empty($_GET['type'])) {
        $where[] = "p.type = ?";
        $params[] = sanitize($_GET['type']);
        $types .= 's';
    }
    if (!empty($_GET['barangay'])) {
        $where[] = "p.barangay_id = ?";
        $params[] = (int)$_GET['barangay'];
        $types .= 'i';
    }
    if (!empty($_GET['min_price'])) {
        $where[] = "p.price_min >= ?";
        $params[] = (float)$_GET['min_price'];
        $types .= 'd';
    }
    if (!empty($_GET['max_price'])) {
        $where[] = "p.price_min <= ?";
        $params[] = (float)$_GET['max_price'];
        $types .= 'd';
    }
    if (!empty($_GET['status'])) {
        $where[] = "p.status = ?";
        $params[] = sanitize($_GET['status']);
        $types .= 's';
    }
    if (!empty($_GET['search'])) {
        $search = '%' . sanitize($_GET['search']) . '%';
        $where[] = "(p.title LIKE ? OR p.address LIKE ? OR p.description LIKE ?)";
        $params[] = $search; $params[] = $search; $params[] = $search;
        $types .= 'sss';
    }

    $sql = buildPropertySelect() . " WHERE " . implode(' AND ', $where) . " ORDER BY p.is_featured DESC, p.created_at DESC";

    $limit = min((int)($_GET['limit'] ?? 20), 100);
    $offset = (int)($_GET['offset'] ?? 0);
    $sql .= " LIMIT ? OFFSET ?";
    $params[] = $limit; $params[] = $offset;
    $types .= 'ii';

    $stmt = $db->prepare($sql);
    if (!empty($params)) {
        $stmt->bind_param($types, ...$params);
    }
    $stmt->execute();
    $results = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

    foreach ($results as &$row) {
        $row['amenities'] = json_decode($row['amenities'] ?? '[]', true);
        $row['avg_rating'] = $row['avg_rating'] ? round($row['avg_rating'], 1) : null;
        // Map price_min to price for frontend compatibility if needed
        $row['price'] = $row['price_min'];
    }

    // Count
    $countSql = "SELECT COUNT(*) as total FROM listings p WHERE " . implode(' AND ', $where);
    $countStmt = $db->prepare($countSql);
    if (!empty($params)) {
        array_pop($params); array_pop($params);
        $countTypes = substr($types, 0, -2);
        if (!empty($params)) $countStmt->bind_param($countTypes, ...$params);
    }
    $countStmt->execute();
    $total = $countStmt->get_result()->fetch_assoc()['total'];

    respondSuccess(['properties' => $results, 'total' => (int)$total, 'limit' => $limit, 'offset' => $offset]);
}

function handleDetail($id) {
    if (!$id) respondError('Listing ID required.');
    $db = getMysqliDB();

    // Increment views
    $viewStmt = $db->prepare("UPDATE listings SET views = views + 1 WHERE id = ?");
    $viewStmt->bind_param('i', $id);
    $viewStmt->execute();

    $sql = buildPropertySelect() . " WHERE p.id = ?";
    $stmt = $db->prepare($sql);
    $stmt->bind_param('i', $id);
    $stmt->execute();
    $property = $stmt->get_result()->fetch_assoc();

    if (!$property) respondError('Listing not found.', 404);

    $property['amenities'] = json_decode($property['amenities'] ?? '[]', true);
    $property['price'] = $property['price_min'];

    // Images
    $imgStmt = $db->prepare("SELECT * FROM listing_images WHERE listing_id = ? ORDER BY is_primary DESC");
    $imgStmt->bind_param('i', $id);
    $imgStmt->execute();
    $property['images'] = $imgStmt->get_result()->fetch_all(MYSQLI_ASSOC);

    // Reviews
    $revStmt = $db->prepare("SELECT r.*, u.name AS fullname, u.avatar FROM reviews r JOIN users u ON r.user_id = u.id WHERE r.listing_id = ? ORDER BY r.created_at DESC LIMIT 10");
    $revStmt->bind_param('i', $id);
    $revStmt->execute();
    $property['reviews'] = $revStmt->get_result()->fetch_all(MYSQLI_ASSOC);

    $property['avg_rating'] = $property['avg_rating'] ? round($property['avg_rating'], 1) : null;

    respondSuccess(['property' => $property]);
}

function handleCreate() {
    $user = requireAuth(['landlord', 'admin']);
    $data = getRequestBody();

    $required = ['title', 'type', 'address', 'price'];
    foreach ($required as $field) {
        if (empty($data[$field])) respondError("Field '$field' is required.");
    }

    $db = getMysqliDB();
    $userId = $user['id'];
    $title = sanitize($data['title']);
    $description = sanitize($data['description'] ?? '');
    $type = sanitize($data['type']);
    $address = sanitize($data['address']);
    $barangayId = !empty($data['barangay_id']) ? (int)$data['barangay_id'] : null;
    $lat = !empty($data['lat']) ? (float)$data['lat'] : null;
    $lng = !empty($data['lng']) ? (float)$data['lng'] : null;
    $price = (float)$data['price'];
    $amenities = json_encode($data['amenities'] ?? []);
    $status = $user['role'] === 'admin' ? 'approved' : 'pending';

    $stmt = $db->prepare("INSERT INTO listings (user_id, title, description, type, address, barangay_id, latitude, longitude, price_min, price_max, amenities, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
    $stmt->bind_param('isssssddddss', $userId, $title, $description, $type, $address, $barangayId, $lat, $lng, $price, $price, $amenities, $status);

    if (!$stmt->execute()) respondError('Failed to create listing.');

    $propId = $db->insert_id;

    // Handle images
    if (!empty($data['images'])) {
        $isPrimary = 1;
        foreach ($data['images'] as $imgUrl) {
            $imgStmt = $db->prepare("INSERT INTO listing_images (listing_id, image_path, is_primary) VALUES (?, ?, ?)");
            $imgStmt->bind_param('isi', $propId, $imgUrl, $isPrimary);
            $imgStmt->execute();
            $isPrimary = 0;
        }
    }

    // Notify admins
    $adminRes = $db->query("SELECT id FROM users WHERE role = 'admin'");
    while ($admin = $adminRes->fetch_assoc()) {
        addNotification($admin['id'], 'New Listing Submitted', "A new listing '$title' has been submitted for approval.", 'approval');
    }

    respondSuccess(['property_id' => $propId], 'Listing submitted successfully. Awaiting admin approval.');
}

function handleUpdate($id) {
    if (!$id) respondError('Listing ID required.');
    $user = requireAuth(['landlord', 'admin']);
    $db = getMysqliDB();

    $propStmt = $db->prepare("SELECT * FROM listings WHERE id = ?");
    $propStmt->bind_param('i', $id);
    $propStmt->execute();
    $prop = $propStmt->get_result()->fetch_assoc();
    if (!$prop) respondError('Listing not found.', 404);
    if ($user['role'] === 'landlord' && $prop['user_id'] != $user['id']) respondError('Forbidden.', 403);

    $data = getRequestBody();
    $fields = [];
    $params = [];
    $types = '';

    $updatable = ['title', 'description', 'type', 'address', 'status'];
    foreach ($updatable as $field) {
        if (isset($data[$field])) {
            $fields[] = "$field = ?";
            $params[] = sanitize($data[$field]);
            $types .= 's';
        }
    }
    if (isset($data['price'])) {
        $fields[] = "price_min = ?"; $params[] = (float)$data['price']; $types .= 'd';
        $fields[] = "price_max = ?"; $params[] = (float)$data['price']; $types .= 'd';
    }
    if (isset($data['amenities'])) {
        $fields[] = "amenities = ?";
        $params[] = json_encode($data['amenities']);
        $types .= 's';
    }
    if (isset($data['lat'])) { $fields[] = "latitude = ?"; $params[] = (float)$data['lat']; $types .= 'd'; }
    if (isset($data['lng'])) { $fields[] = "longitude = ?"; $params[] = (float)$data['lng']; $types .= 'd'; }
    if (isset($data['barangay_id'])) { $fields[] = "barangay_id = ?"; $params[] = (int)$data['barangay_id']; $types .= 'i'; }

    if (empty($fields)) respondError('No fields to update.');

    $params[] = $id;
    $types .= 'i';

    $sql = "UPDATE listings SET " . implode(', ', $fields) . " WHERE id = ?";
    $stmt = $db->prepare($sql);
    $stmt->bind_param($types, ...$params);

    if (!$stmt->execute()) respondError('Update failed.');
    respondSuccess([], 'Listing updated successfully.');
}

function handleDelete($id) {
    if (!$id) respondError('Listing ID required.');
    $user = requireAuth(['landlord', 'admin']);
    $db = getMysqliDB();

    $propStmt = $db->prepare("SELECT * FROM listings WHERE id = ?");
    $propStmt->bind_param('i', $id);
    $propStmt->execute();
    $prop = $propStmt->get_result()->fetch_assoc();
    if (!$prop) respondError('Listing not found.', 404);
    if ($user['role'] === 'landlord' && $prop['user_id'] != $user['id']) respondError('Forbidden.', 403);

    $delStmt = $db->prepare("DELETE FROM listings WHERE id = ?");
    $delStmt->bind_param('i', $id);
    $delStmt->execute();
    respondSuccess([], 'Listing deleted.');
}

function handleMine() {
    $user = requireAuth(['landlord', 'admin']);
    $db = getMysqliDB();

    $sql = buildPropertySelect() . " WHERE p.user_id = ? ORDER BY p.created_at DESC";
    $stmt = $db->prepare($sql);
    $stmt->bind_param('i', $user['id']);
    $stmt->execute();
    $properties = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

    foreach ($properties as &$row) {
        $row['amenities'] = json_decode($row['amenities'] ?? '[]', true);
        $row['price'] = $row['price_min'];
    }
    respondSuccess(['properties' => $properties]);
}

function handleListAll() {
    requireAuth(['admin']);
    $db = getMysqliDB();

    $sql = buildPropertySelect() . " ORDER BY p.created_at DESC";
    $properties = $db->query($sql)->fetch_all(MYSQLI_ASSOC);

    foreach ($properties as &$row) {
        $row['amenities'] = json_decode($row['amenities'] ?? '[]', true);
        $row['price'] = $row['price_min'];
    }
    respondSuccess(['properties' => $properties]);
}

function handleApprove($id) {
    if (!$id && $_SERVER['REQUEST_METHOD'] === 'POST') {
        $data = getRequestBody();
        $id = $data['id'] ?? null;
    }
    if (!$id) respondError('Listing ID required.');
    $user = requireAuth(['admin']);
    $db = getMysqliDB();

    $updStmt = $db->prepare("UPDATE listings SET status = 'approved', rejection_reason = NULL WHERE id = ?");
    $updStmt->bind_param('i', $id);
    $updStmt->execute();

    $propStmt = $db->prepare("SELECT user_id, title FROM listings WHERE id = ?");
    $propStmt->bind_param('i', $id);
    $propStmt->execute();
    $prop = $propStmt->get_result()->fetch_assoc();
    if ($prop) {
        addNotification($prop['user_id'], 'Listing Approved', "Your listing '{$prop['title']}' has been approved!", 'approval');
    }

    respondSuccess([], 'Listing approved.');
}

function handleReject($id) {
    if (!$id && $_SERVER['REQUEST_METHOD'] === 'POST') {
        $data = getRequestBody();
        $id = $data['id'] ?? null;
        $reason = $data['reason'] ?? null;
    }
    if (!$id) respondError('Listing ID required.');
    $user = requireAuth(['admin']);
    $db = getMysqliDB();

    $updStmt = $db->prepare("UPDATE listings SET status = 'rejected', rejection_reason = ? WHERE id = ?");
    $updStmt->bind_param('si', $reason, $id);
    
    if (!$updStmt->execute()) {
        // If it fails, maybe the column is missing? Let's try to add it and retry
        if ($db->errno === 1054) { // Unknown column 'rejection_reason'
            $db->query("ALTER TABLE listings ADD COLUMN rejection_reason TEXT DEFAULT NULL AFTER status");
            $updStmt->execute();
        } else {
            respondError('Database error: ' . $db->error);
        }
    }

    $propStmt = $db->prepare("SELECT user_id, title FROM listings WHERE id = ?");
    $propStmt->bind_param('i', $id);
    $propStmt->execute();
    $prop = $propStmt->get_result()->fetch_assoc();
    if ($prop) {
        $notifMsg = "Your listing '{$prop['title']}' was not approved.";
        if ($reason) $notifMsg .= " Reason: $reason";
        addNotification($prop['user_id'], 'Listing Rejected', $notifMsg, 'approval');
    }

    respondSuccess([], 'Listing rejected.');
}

function handleBarangays() {
    $db = getMysqliDB();
    $results = $db->query("SELECT * FROM barangays ORDER BY name")->fetch_all(MYSQLI_ASSOC);
    respondSuccess(['barangays' => $results]);
}

function handleSave($id) {
    if (!$id) respondError('Listing ID required.');
    $user = requireAuth(['tenant']);
    $db = getMysqliDB();

    $check = $db->prepare("SELECT id FROM favorites WHERE user_id = ? AND listing_id = ?");
    $check->bind_param('ii', $user['id'], $id);
    $check->execute();

    if ($check->get_result()->num_rows > 0) {
        $stmt = $db->prepare("DELETE FROM favorites WHERE user_id = ? AND listing_id = ?");
        $stmt->bind_param('ii', $user['id'], $id);
        $stmt->execute();
        respondSuccess(['saved' => false], 'Removed from favorites.');
    } else {
        $stmt = $db->prepare("INSERT INTO favorites (user_id, listing_id) VALUES (?, ?)");
        $stmt->bind_param('ii', $user['id'], $id);
        $stmt->execute();
        respondSuccess(['saved' => true], 'Listing saved to favorites.');
    }
}

function handleSaved() {
    $user = requireAuth(['tenant']);
    $db = getMysqliDB();

    $sql = buildPropertySelect() . " INNER JOIN favorites f ON f.listing_id = p.id WHERE f.user_id = ? ORDER BY f.created_at DESC";
    $stmt = $db->prepare($sql);
    $stmt->bind_param('i', $user['id']);
    $stmt->execute();
    $properties = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

    foreach ($properties as &$row) {
        $row['amenities'] = json_decode($row['amenities'] ?? '[]', true);
        $row['price'] = $row['price_min'];
    }
    respondSuccess(['properties' => $properties]);
}

function handleFeatured() {
    $db = getMysqliDB();
    $sql = buildPropertySelect() . " WHERE p.is_featured = 1 AND p.status = 'approved' ORDER BY p.created_at DESC LIMIT 6";
    $results = $db->query($sql)->fetch_all(MYSQLI_ASSOC);
    foreach ($results as &$row) {
        $row['amenities'] = json_decode($row['amenities'] ?? '[]', true);
        $row['price'] = $row['price_min'];
    }
    respondSuccess(['properties' => $results]);
}
