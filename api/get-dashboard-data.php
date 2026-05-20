<?php
// api/get-dashboard-data.php
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
header('Access-Control-Allow-Origin: ' . ($origin ?: '*'));
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json');

require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/functions.php';

// Check if user is logged in via session
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'Unauthorized']);
    exit();
}

$userId = $_SESSION['user_id'];
$db = getDB();

try {
    // 1. Get Stats
    $stmt = $db->prepare("SELECT COUNT(*) FROM listings WHERE user_id = ? AND status = 'approved'");
    $stmt->execute([$userId]);
    $activeListings = (int)$stmt->fetchColumn();

    $stmt = $db->prepare("SELECT COUNT(*) FROM listings WHERE user_id = ? AND status = 'pending'");
    $stmt->execute([$userId]);
    $pendingListings = (int)$stmt->fetchColumn();

    $stmt = $db->prepare("SELECT COALESCE(SUM(views),0) FROM listings WHERE user_id = ?");
    $stmt->execute([$userId]);
    $totalViews = (int)$stmt->fetchColumn();

    $stmt = $db->prepare("SELECT COUNT(*) FROM inquiries WHERE landlord_id = ? AND status = 'new'");
    $stmt->execute([$userId]);
    $newInquiries = (int)$stmt->fetchColumn();

    $stmt = $db->prepare("SELECT COUNT(*) FROM favorites f JOIN listings l ON f.listing_id = l.id WHERE l.user_id = ?");
    $stmt->execute([$userId]);
    $totalFavs = (int)$stmt->fetchColumn();

    // 2. Get Recent Listings
    $stmt = $db->prepare("
        SELECT l.*, 
        (SELECT image_path FROM listing_images li WHERE li.listing_id = l.id AND li.is_primary=1 LIMIT 1) as primary_image 
        FROM listings l 
        WHERE l.user_id = ? 
        ORDER BY l.created_at DESC LIMIT 5
    ");
    $stmt->execute([$userId]);
    $recentListings = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // 3. Get Recent Inquiries
    $stmt = $db->prepare("
        SELECT i.*, l.title as listing_title 
        FROM inquiries i 
        JOIN listings l ON i.listing_id = l.id 
        WHERE i.landlord_id = ? 
        ORDER BY i.created_at DESC LIMIT 5
    ");
    $stmt->execute([$userId]);
    $recentInquiries = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'stats' => [
            'active' => $activeListings,
            'pending' => $pendingListings,
            'views' => $totalViews,
            'newInquiries' => $newInquiries,
            'favorites' => $totalFavs
        ],
        'recentListings' => $recentListings,
        'recentInquiries' => $recentInquiries
    ]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
