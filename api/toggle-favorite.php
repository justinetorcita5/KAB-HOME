<?php
// api/toggle-favorite.php
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
header('Access-Control-Allow-Origin: ' . ($origin ?: '*'));
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json');

require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/functions.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Invalid method.']);
    exit;
}

if (!isLoggedIn()) {
    echo json_encode(['success' => false, 'message' => 'Login required.', 'redirect' => '/kab-home-109-project-final/login.php']);
    exit;
}

// Parse input (JSON or form)
$contentType = $_SERVER['CONTENT_TYPE'] ?? '';
if (str_contains($contentType, 'application/json')) {
    $input = json_decode(file_get_contents('php://input'), true) ?? [];
} else {
    $input = $_POST;
}

if (!verifyCSRF($input['csrf_token'] ?? '')) {
    echo json_encode(['success' => false, 'message' => 'Invalid security token.']);
    exit;
}

$listingId = (int)($input['listing_id'] ?? 0);
$userId    = (int)$_SESSION['user_id'];

if (!$listingId) {
    echo json_encode(['success' => false, 'message' => 'Invalid listing.']);
    exit;
}

$db = getDB();

// Check if listing exists
$chk = $db->prepare("SELECT id FROM listings WHERE id = ? AND status = 'approved'");
$chk->execute([$listingId]);
if (!$chk->fetch()) {
    echo json_encode(['success' => false, 'message' => 'Listing not found.']);
    exit;
}

// Check if already favorited
$exists = $db->prepare("SELECT id FROM favorites WHERE user_id = ? AND listing_id = ?");
$exists->execute([$userId, $listingId]);
$fav = $exists->fetch();

if ($fav) {
    // Remove favorite
    $db->prepare("DELETE FROM favorites WHERE user_id = ? AND listing_id = ?")->execute([$userId, $listingId]);
    echo json_encode(['success' => true, 'favorited' => false, 'message' => 'Removed from favorites.']);
} else {
    // Add favorite
    $db->prepare("INSERT INTO favorites (user_id, listing_id) VALUES (?, ?)")->execute([$userId, $listingId]);
    echo json_encode(['success' => true, 'favorited' => true, 'message' => 'Added to favorites!']);
}
