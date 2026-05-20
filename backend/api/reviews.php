<?php
// backend/api/reviews.php
require_once __DIR__ . '/../config/helpers.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? 'list';

switch ($action) {
    case 'list':     handleList(); break;
    case 'list_all': handleListAll(); break;
    case 'create':   if ($method === 'POST') handleCreate(); else respondError('Method not allowed', 405); break;
    case 'delete':   handleDelete((int)($_GET['id'] ?? 0)); break;
    default: respondError('Invalid action', 404);
}

function handleList() {
    $listingId = (int)($_GET['listing_id'] ?? $_GET['property_id'] ?? 0);
    if (!$listingId) respondError('Listing ID required.');
    $db = getMysqliDB();
    $stmt = $db->prepare("SELECT r.*, u.name AS fullname, u.avatar, l.title AS property_title 
                          FROM reviews r 
                          JOIN users u ON r.user_id = u.id 
                          JOIN listings l ON r.listing_id = l.id
                          WHERE r.listing_id = ? 
                          ORDER BY r.created_at DESC");
    $stmt->bind_param('i', $listingId);
    $stmt->execute();
    $reviews = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
    respondSuccess(['reviews' => $reviews]);
}

function handleListAll() {
    requireAuth(['admin']);
    $db = getMysqliDB();
    $sql = "SELECT r.*, u.name AS fullname, u.avatar, l.title AS property_title 
            FROM reviews r 
            JOIN users u ON r.user_id = u.id 
            JOIN listings l ON r.listing_id = l.id
            ORDER BY r.created_at DESC";
    $reviews = $db->query($sql)->fetch_all(MYSQLI_ASSOC);
    respondSuccess(['reviews' => $reviews]);
}

function handleCreate() {
    $user = requireAuth(['tenant']);
    $data = getRequestBody();
    $listingId = (int)($data['listing_id'] ?? $data['property_id'] ?? 0);
    $rating = (int)($data['rating'] ?? 0);
    $comment = sanitize($data['comment'] ?? '');

    if (!$listingId || $rating < 1 || $rating > 5) respondError('Invalid listing ID or rating.');

    $db = getMysqliDB();
    $check = $db->prepare("SELECT id FROM reviews WHERE listing_id = ? AND user_id = ?");
    $check->bind_param('ii', $listingId, $user['id']);
    $check->execute();
    if ($check->get_result()->num_rows > 0) respondError('You already reviewed this listing.');

    $stmt = $db->prepare("INSERT INTO reviews (listing_id, user_id, rating, comment) VALUES (?, ?, ?, ?)");
    $stmt->bind_param('iiis', $listingId, $user['id'], $rating, $comment);
    if (!$stmt->execute()) respondError('Failed to submit review.');

    respondSuccess(['review_id' => $db->insert_id], 'Review submitted!');
}

function handleDelete($id) {
    if (!$id) respondError('Review ID required.');
    $user = requireAuth(['admin']);
    $db = getMysqliDB();
    $stmt = $db->prepare("DELETE FROM reviews WHERE id = ?");
    $stmt->bind_param('i', $id);
    $stmt->execute();
    respondSuccess([], 'Review deleted.');
}
