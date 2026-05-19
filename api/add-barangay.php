<?php
// api/add-barangay.php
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

try {
    require_once __DIR__ . '/../includes/db.php';

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);
        echo json_encode(['success' => false, 'error' => 'Method not allowed']);
        exit();
    }

    // Get input data (handle both JSON and Form Data)
    $rawInput = file_get_contents('php://input');
    $data = json_decode($rawInput, true);

    if (json_last_error() !== JSON_ERROR_NONE) {
        $name = trim($_POST['name'] ?? '');
        $lat  = (float)($_POST['latitude'] ?? 9.9836);
        $lng  = (float)($_POST['longitude'] ?? 122.8136);
    } else {
        $name = trim($data['name'] ?? '');
        $lat  = (float)($data['latitude'] ?? 9.9836);
        $lng  = (float)($data['longitude'] ?? 122.8136);
    }

    if (!$name) {
        echo json_encode(['success' => false, 'error' => 'Barangay name is required']);
        exit();
    }

    $db = getDB();
    
    // Check if exists
    $stmt = $db->prepare("SELECT id FROM barangays WHERE name = ?");
    $stmt->execute([$name]);
    if ($stmt->fetch()) {
        echo json_encode(['success' => false, 'error' => 'Barangay "' . $name . '" already exists in the list.']);
        exit();
    }

    // Insert new barangay
    $stmt = $db->prepare("INSERT INTO barangays (name, latitude, longitude) VALUES (?, ?, ?)");
    $stmt->execute([$name, $lat, $lng]);
    $newId = $db->lastInsertId();

    echo json_encode([
        'success' => true, 
        'id' => $newId, 
        'name' => $name,
        'latitude' => $lat,
        'longitude' => $lng
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Database error: ' . $e->getMessage()]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Server error: ' . $e->getMessage()]);
}

