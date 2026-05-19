<?php
// api/get-home-data.php - Public data for Home page
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
header('Access-Control-Allow-Origin: ' . ($origin ?: '*'));
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json');

require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/functions.php';

$db = getDB();

// 1. Get Stats
$stats = getTotalStats();

// 2. Get Barangays
$barangays = getAllBarangays();

// 3. Get Featured Listings (Top 6)
$featuredListings = getFeaturedListings(6);

// Format featured listings to match api/get-listings.php format
$formattedListings = [];
foreach ($featuredListings as $row) {
    $amenitiesArr = [];
    if ($row['amenities']) {
        $amenitiesArr = is_array($row['amenities']) ? $row['amenities'] : (json_decode($row['amenities'], true) ?? []);
    }
    $primaryImg = $row['primary_image'] ?: 'https://placehold.co/800x500/e5e7eb/9ca3af?text=No+Image';
    $isNew      = isNewListing($row['created_at']);
    $avgRating  = round((float)$row['avg_rating'], 1);

    $formattedListings[] = [
        'id'                 => (int)$row['id'],
        'title'              => $row['title'],
        'type'               => $row['type'],
        'price_min'          => (float)$row['price_min'],
        'price_max'          => (float)$row['price_max'],
        'price_display'      => '₱' . number_format($row['price_min'], 0) . ($row['price_min'] != $row['price_max'] ? ' - ₱' . number_format($row['price_max'], 0) : '') . '/mo',
        'address'            => $row['address'],
        'barangay'           => $row['barangay'] ?? '',
        'barangay_id'        => (int)$row['barangay_id'],
        'amenities'          => $amenitiesArr,
        'available_slots'    => (int)$row['available_slots'],
        'is_featured'        => (bool)$row['is_featured'],
        'is_new'             => $isNew,
        'landlord_verified'  => (bool)$row['landlord_verified'],
        'primary_image'      => $primaryImg,
        'avg_rating'         => $avgRating,
        'review_count'       => (int)$row['review_count'],
        'created_at'         => $row['created_at'],
    ];
}

// 4. Get Reviews (Testimonials)
$reviews = $db->query("
    SELECT r.*, u.name as reviewer_name, l.title as listing_title 
    FROM reviews r 
    JOIN users u ON r.user_id = u.id 
    JOIN listings l ON r.listing_id = l.id 
    WHERE r.rating >= 4
    ORDER BY RAND() LIMIT 3
")->fetchAll();

echo json_encode([
    'success'   => true,
    'stats'     => $stats,
    'barangays' => $barangays,
    'featured'  => $formattedListings,
    'reviews'   => $reviews
]);
