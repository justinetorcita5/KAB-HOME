<?php
// api/add-listing.php
error_reporting(E_ALL);
ini_set('display_errors', 1);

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

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'Unauthorized']);
    exit();
}

$userId = $_SESSION['user_id'];
$db = getDB();

try {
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
        throw new Exception('Please fill in all required fields (Title, Type, Price, Barangay).');
    }

    // Get barangay name
    $bStmt = $db->prepare("SELECT name FROM barangays WHERE id = ?");
    $bStmt->execute([$barangayId]);
    $bRow  = $bStmt->fetch();
    $barangayName = $bRow['name'] ?? '';

    $stmt = $db->prepare("
        INSERT INTO listings (user_id, title, description, type, price_min, price_max, address, barangay, barangay_id, latitude, longitude, amenities, available_slots, gender_preference, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
    ");
    $stmt->execute([
        $userId, $title, $desc, $type, $priceMin, $priceMax, $address,
        $barangayName, $barangayId, $lat ?: null, $lng ?: null,
        json_encode($amenities), $slots, $gender
    ]);
    $newId = (int)$db->lastInsertId();

    // Handle image uploads
    $uploadDir = __DIR__ . '/../assets/uploads/';
    if (!is_dir($uploadDir)) mkdir($uploadDir, 0755, true);

    $isPrimary = 1;
    if (!empty($_FILES['images']['name'][0])) {
        foreach ($_FILES['images']['name'] as $i => $name) {
            if ($_FILES['images']['error'][$i] !== UPLOAD_ERR_OK) continue;
            
            $fileArr = [
                'name'     => $_FILES['images']['name'][$i],
                'type'     => $_FILES['images']['type'][$i],
                'tmp_name' => $_FILES['images']['tmp_name'][$i],
                'error'    => $_FILES['images']['error'][$i],
                'size'     => $_FILES['images']['size'][$i],
            ];
            
            // Re-using validation logic from functions.php if available, 
            // otherwise basic validation here
            $ext = strtolower(pathinfo($name, PATHINFO_EXTENSION));
            if (!in_array($ext, ['jpg', 'jpeg', 'png', 'webp'])) continue;
            if ($fileArr['size'] > 2 * 1024 * 1024) continue;

            $filename = uniqid('listing_' . $newId . '_') . '.' . $ext;
            
            if (move_uploaded_file($fileArr['tmp_name'], $uploadDir . $filename)) {
                $imgStmt = $db->prepare("INSERT INTO listing_images (listing_id, image_path, is_primary, sort_order) VALUES (?, ?, ?, ?)");
                $imgStmt->execute([$newId, '/kab-home-109-project-final/assets/uploads/' . $filename, $isPrimary, $i]);
                $isPrimary = 0;
            }
        }
    }

    echo json_encode(['success' => true, 'listing_id' => $newId]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
