<?php
// api/get-listings.php - JSON API for listings
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
header('Access-Control-Allow-Origin: ' . ($origin ?: '*'));
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json');

require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/functions.php';

$db = getDB();

// Collect and sanitize inputs
$search    = trim($_GET['search'] ?? '');
$types     = $_GET['type'] ?? [];
$priceMin  = (float)($_GET['price_min'] ?? 0);
$priceMax  = (float)($_GET['price_max'] ?? 99999);
$barangayId= (int)($_GET['barangay_id'] ?? 0);
$amenities = $_GET['amenities'] ?? [];
$gender    = trim($_GET['gender'] ?? '');
$sort      = trim($_GET['sort'] ?? 'newest');
$page      = max(1, (int)($_GET['page'] ?? 1));
$perPage   = (int)($_GET['per_page'] ?? 12);
$offset    = ($page - 1) * $perPage;

// Map bounds for map search
$neLat  = !empty($_GET['ne_lat'])  ? (float)$_GET['ne_lat']  : null;
$neLng  = !empty($_GET['ne_lng'])  ? (float)$_GET['ne_lng']  : null;
$swLat  = !empty($_GET['sw_lat'])  ? (float)$_GET['sw_lat']  : null;
$swLng  = !empty($_GET['sw_lng'])  ? (float)$_GET['sw_lng']  : null;

// Build WHERE clauses
$where  = ["l.status = 'approved'"];
$params = [];

if ($search) {
    $where[]  = "(l.title LIKE ? OR l.address LIKE ? OR l.barangay LIKE ? OR l.description LIKE ?)";
    $s = "%$search%";
    array_push($params, $s, $s, $s, $s);
}

if (!empty($types) && is_array($types)) {
    $placeholders = implode(',', array_fill(0, count($types), '?'));
    $where[] = "l.type IN ($placeholders)";
    foreach ($types as $t) $params[] = $t;
} elseif (!empty($types) && is_string($types)) {
    $where[] = "l.type = ?";
    $params[] = $types;
}

if ($priceMin > 0) {
    $where[] = "l.price_max >= ?";
    $params[] = $priceMin;
}
if ($priceMax < 99999) {
    $where[] = "l.price_min <= ?";
    $params[] = $priceMax;
}

if ($barangayId > 0) {
    $where[] = "l.barangay_id = ?";
    $params[] = $barangayId;
}

if ($gender && $gender !== 'any') {
    $where[] = "(l.gender_preference = ? OR l.gender_preference = 'any')";
    $params[] = $gender;
}

// Map bounds filter
if ($neLat !== null && $swLat !== null) {
    $where[] = "l.latitude BETWEEN ? AND ?";
    $params[] = $swLat;
    $params[] = $neLat;
    $where[] = "l.longitude BETWEEN ? AND ?";
    $params[] = $swLng;
    $params[] = $neLng;
}

// Amenities filter
if (!empty($amenities) && is_array($amenities)) {
    foreach ($amenities as $a) {
        $where[] = "JSON_CONTAINS(l.amenities, ?)";
        $params[] = json_encode($a);
    }
}

$whereStr = implode(' AND ', $where);

// Sort
$orderBy = 'l.created_at DESC';
switch ($sort) {
    case 'price_asc':    $orderBy = 'l.price_min ASC'; break;
    case 'price_desc':   $orderBy = 'l.price_min DESC'; break;
    case 'most_viewed':  $orderBy = 'l.views DESC'; break;
    case 'rating':       $orderBy = 'avg_rating DESC'; break;
    case 'featured':     $orderBy = 'l.is_featured DESC, l.created_at DESC'; break;
}

// Count total
$countSql = "SELECT COUNT(*) FROM listings l WHERE $whereStr";
$countStmt = $db->prepare($countSql);
$countStmt->execute($params);
$total = (int)$countStmt->fetchColumn();
$totalPages = (int)ceil($total / $perPage);

// Fetch listings
$sql = "
    SELECT 
        l.id, l.title, l.type, l.price_min, l.price_max,
        l.address, l.barangay, l.barangay_id,
        l.latitude, l.longitude,
        l.amenities, l.available_slots, l.gender_preference,
        l.is_featured, l.views, l.created_at,
        l.status,
        u.name as landlord_name, u.is_verified as landlord_verified,
        u.phone as landlord_phone,
        (SELECT image_path FROM listing_images li WHERE li.listing_id = l.id AND li.is_primary = 1 LIMIT 1) as primary_image,
        (SELECT image_path FROM listing_images li2 WHERE li2.listing_id = l.id ORDER BY li2.sort_order LIMIT 1) as fallback_image,
        COALESCE((SELECT AVG(r.rating) FROM reviews r WHERE r.listing_id = l.id), 0) as avg_rating,
        (SELECT COUNT(*) FROM reviews r2 WHERE r2.listing_id = l.id) as review_count
    FROM listings l
    JOIN users u ON l.user_id = u.id
    WHERE $whereStr
    ORDER BY $orderBy
    LIMIT ? OFFSET ?
";

$listParams = array_merge($params, [$perPage, $offset]);
$stmt = $db->prepare($sql);
$stmt->execute($listParams);
$rows = $stmt->fetchAll();

// Format output
$listings = [];
foreach ($rows as $row) {
    $amenitiesArr = [];
    if ($row['amenities']) {
        $amenitiesArr = json_decode($row['amenities'], true) ?? [];
    }
    $primaryImg = $row['primary_image'] ?: ($row['fallback_image'] ?: 'https://placehold.co/800x500/e5e7eb/9ca3af?text=No+Image');
    $isNew      = (new DateTime())->diff(new DateTime($row['created_at']))->days <= 7;
    $avgRating  = round((float)$row['avg_rating'], 1);

    $listings[] = [
        'id'                 => (int)$row['id'],
        'title'              => $row['title'],
        'type'               => $row['type'],
        'price_min'          => (float)$row['price_min'],
        'price_max'          => (float)$row['price_max'],
        'price_display'      => '₱' . number_format($row['price_min'], 0) . ($row['price_min'] != $row['price_max'] ? ' - ₱' . number_format($row['price_max'], 0) : '') . '/mo',
        'address'            => $row['address'],
        'barangay'           => $row['barangay'],
        'barangay_id'        => (int)$row['barangay_id'],
        'latitude'           => (float)$row['latitude'],
        'longitude'          => (float)$row['longitude'],
        'amenities'          => $amenitiesArr,
        'available_slots'    => (int)$row['available_slots'],
        'gender_preference'  => $row['gender_preference'],
        'is_featured'        => (bool)$row['is_featured'],
        'views'              => (int)$row['views'],
        'is_new'             => $isNew,
        'landlord_name'      => $row['landlord_name'],
        'landlord_verified'  => (bool)$row['landlord_verified'],
        'landlord_phone'     => $row['landlord_phone'],
        'primary_image'      => $primaryImg,
        'avg_rating'         => $avgRating,
        'review_count'       => (int)$row['review_count'],
        'url'                => '/kab-home-109-project-final/listing-detail.php?id=' . $row['id'],
        'created_at'         => $row['created_at'],
    ];
}

echo json_encode([
    'success'    => true,
    'listings'   => $listings,
    'total'      => $total,
    'pages'      => $totalPages,
    'page'       => $page,
    'per_page'   => $perPage,
]);
