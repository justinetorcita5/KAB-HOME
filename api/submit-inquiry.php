<?php
// api/submit-inquiry.php
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
header('Access-Control-Allow-Origin: ' . ($origin ?: '*'));
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json');

require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/functions.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Invalid request method.']);
    exit;
}

// Accept both form-data and JSON
$input = [];
$contentType = $_SERVER['CONTENT_TYPE'] ?? '';
if (str_contains($contentType, 'application/json')) {
    $raw   = file_get_contents('php://input');
    $input = json_decode($raw, true) ?? [];
} else {
    $input = $_POST;
}

// CSRF check
if (!verifyCSRF($input['csrf_token'] ?? '')) {
    echo json_encode(['success' => false, 'message' => 'Invalid security token. Please refresh and try again.']);
    exit;
}

// Rate limit: max 3 inquiries per hour per IP
if (!checkInquiryRateLimit()) {
    echo json_encode(['success' => false, 'message' => 'Too many inquiries. Please wait an hour before sending more.']);
    exit;
}

// Sanitize & validate inputs
$listingId  = (int)($input['listing_id'] ?? 0);
$name       = trim($input['name'] ?? '');
$email      = trim($input['email'] ?? '');
$phone      = trim($input['phone'] ?? '');
$message    = trim($input['message'] ?? '');
$moveInDate = trim($input['move_in_date'] ?? '');

if (!$listingId) {
    echo json_encode(['success' => false, 'message' => 'Invalid listing.']);
    exit;
}
if (!$name || strlen($name) < 2) {
    echo json_encode(['success' => false, 'message' => 'Please enter your full name.']);
    exit;
}
if (!$email || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success' => false, 'message' => 'Please enter a valid email address.']);
    exit;
}
if (!$message || strlen($message) < 10) {
    echo json_encode(['success' => false, 'message' => 'Message must be at least 10 characters.']);
    exit;
}
if (strlen($message) > 2000) {
    echo json_encode(['success' => false, 'message' => 'Message is too long (max 2000 characters).']);
    exit;
}

// Validate move-in date
$validMoveIn = null;
if ($moveInDate) {
    $dt = DateTime::createFromFormat('Y-m-d', $moveInDate);
    if ($dt && $dt->format('Y-m-d') === $moveInDate && $dt >= new DateTime('today')) {
        $validMoveIn = $moveInDate;
    }
}

// Verify listing exists and get landlord_id
$db   = getDB();
$stmt = $db->prepare("SELECT id, user_id, status FROM listings WHERE id = ? AND status = 'approved'");
$stmt->execute([$listingId]);
$listing = $stmt->fetch();

if (!$listing) {
    echo json_encode(['success' => false, 'message' => 'This listing is no longer available.']);
    exit;
}

// Get current user ID if logged in
$senderId = isLoggedIn() ? $_SESSION['user_id'] : null;

// Prevent landlord inquiring their own listing
if ($senderId && $senderId == $listing['user_id']) {
    echo json_encode(['success' => false, 'message' => 'You cannot inquire about your own listing.']);
    exit;
}

// Insert inquiry
$ins = $db->prepare("
    INSERT INTO inquiries (listing_id, sender_id, landlord_id, name, email, phone, message, move_in_date, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'new')
");
$ins->execute([
    $listingId,
    $senderId,
    $listing['user_id'],
    htmlspecialchars($name, ENT_QUOTES, 'UTF-8'),
    htmlspecialchars($email, ENT_QUOTES, 'UTF-8'),
    htmlspecialchars($phone, ENT_QUOTES, 'UTF-8'),
    htmlspecialchars($message, ENT_QUOTES, 'UTF-8'),
    $validMoveIn
]);

echo json_encode([
    'success' => true,
    'message' => 'Your inquiry has been sent to the landlord. They will contact you at ' . htmlspecialchars($email) . ' soon.'
]);
