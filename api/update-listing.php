<?php
// api/update-listing.php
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
$db = getDB();

try {
    $listingId = (int)($_POST['id'] ?? 0);
    if (!$listingId) throw new Exception('Missing listing ID.');

    // Verify ownership
    $check = $db->prepare("SELECT id FROM listings WHERE id = ? AND user_id = ?");
    $check->execute([$listingId, $userId]);
    if (!$check->fetch()) throw new Exception('Unauthorized access.');

    $title      = trim($_POST['title'] ?? '');
    $desc       = trim($_POST['description'] ?? '');
    $type       = trim($_POST['type'] ?? '');
    $priceMin   = (float)($_POST['price_min'] ?? 0);
    $priceMax   = (float)($_POST['price_max'] ?? 0);
    $address    = trim($_POST['address'] ?? '');
    $barangayId = (int)($_POST['barangay_id'] ?? 0);
    $lat        = (float)($_POST['latitude'] ?? 0);
    $lng        = (float)($_POST['longitude'] ?? 0);
    $slots      = (int)($_POST['available_slots'] ?? 0);
    $gender     = trim($_POST['gender_preference'] ?? 'any');
    $amenities  = isset($_POST['amenities']) ? json_decode($_POST['amenities'], true) : [];

    if (!$title || !$type || !$priceMin || !$barangayId) {
        throw new Exception('Please fill in all required fields.');
    }

    // Get barangay name
    $bStmt = $db->prepare("SELECT name FROM barangays WHERE id = ?");
    $bStmt->execute([$barangayId]);
    $bRow  = $bStmt->fetch();
    $barangayName = $bRow['name'] ?? '';

    $stmt = $db->prepare("
        UPDATE listings 
        SET title = ?, description = ?, type = ?, price_min = ?, price_max = ?, address = ?, 
            barangay = ?, barangay_id = ?, latitude = ?, longitude = ?, amenities = ?, 
            available_slots = ?, gender_preference = ?, status = 'pending'
        WHERE id = ? AND user_id = ?
    ");
    $stmt->execute([
        $title, $desc, $type, $priceMin, $priceMax, $address,
        $barangayName, $barangayId, $lat ?: null, $lng ?: null,
        json_encode($amenities), $slots, $gender, $listingId, $userId
    ]);

    // Handle image uploads (add new ones)
    $uploadDir = __DIR__ . '/../assets/uploads/';
    if (!is_dir($uploadDir)) mkdir($uploadDir, 0755, true);

    // Check if there are already primary images
    $primCheck = $db->prepare("SELECT id FROM listing_images WHERE listing_id = ? AND is_primary = 1");
    $primCheck->execute([$listingId]);
    $isPrimary = $primCheck->fetch() ? 0 : 1;

    if (!empty($_FILES['images']['name'][0])) {
        foreach ($_FILES['images']['name'] as $i => $name) {
            if ($_FILES['images']['error'][$i] !== UPLOAD_ERR_OK) continue;
            
            $ext = strtolower(pathinfo($name, PATHINFO_EXTENSION));
            if (!in_array($ext, ['jpg', 'jpeg', 'png', 'webp'])) continue;
            
            $filename = uniqid('listing_' . $listingId . '_') . '.' . $ext;
            
            if (move_uploaded_file($_FILES['images']['tmp_name'][$i], $uploadDir . $filename)) {
                $imgStmt = $db->prepare("INSERT INTO listing_images (listing_id, image_path, is_primary) VALUES (?, ?, ?)");
                $imgStmt->execute([$listingId, '/kab-home-109-project-final/assets/uploads/' . $filename, $isPrimary]);
                $isPrimary = 0;
            }
        }
    }

    echo json_encode(['success' => true, 'message' => 'Listing updated and pending review.']);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
