<?php
// backend/api/analytics.php
require_once __DIR__ . '/../config/helpers.php';

requireAuth(['admin']);
$db = getMysqliDB();

$action = $_GET['action'] ?? 'overview';

switch ($action) {
    case 'overview': handleOverview($db); break;
    case 'monthly':  handleMonthly($db); break;
    case 'types':    handleTypes($db); break;
    case 'barangay': handleBarangay($db); break;
    case 'activity': handleActivity($db); break;
    default: respondError('Invalid action', 404);
}

function handleOverview($db) {
    $data = [
        'total_properties'   => $db->query("SELECT COUNT(*) c FROM listings")->fetch_assoc()['c'],
        'available'          => $db->query("SELECT COUNT(*) c FROM listings WHERE status='approved' AND available_slots > 0")->fetch_assoc()['c'],
        'occupied'           => $db->query("SELECT COUNT(*) c FROM listings WHERE status='approved' AND available_slots = 0")->fetch_assoc()['c'],
        'pending_approval'   => $db->query("SELECT COUNT(*) c FROM listings WHERE status='pending'")->fetch_assoc()['c'],
        'total_users'        => $db->query("SELECT COUNT(*) c FROM users WHERE role!='admin'")->fetch_assoc()['c'],
        'owners'             => $db->query("SELECT COUNT(*) c FROM users WHERE role='landlord'")->fetch_assoc()['c'],
        'tenants'            => $db->query("SELECT COUNT(*) c FROM users WHERE role='tenant'")->fetch_assoc()['c'],
        'total_inquiries'    => $db->query("SELECT COUNT(*) c FROM inquiries")->fetch_assoc()['c'],
        'pending_inquiries'  => $db->query("SELECT COUNT(*) c FROM inquiries WHERE status='new'")->fetch_assoc()['c'],
        'accepted_inquiries' => $db->query("SELECT COUNT(*) c FROM inquiries WHERE status='replied'")->fetch_assoc()['c'],
        'total_reviews'      => $db->query("SELECT COUNT(*) c FROM reviews")->fetch_assoc()['c'],
        'avg_rating'         => round((float)$db->query("SELECT AVG(rating) v FROM reviews")->fetch_assoc()['v'], 1),
        'total_views'        => (int)$db->query("SELECT SUM(views) v FROM listings")->fetch_assoc()['v'],
        'most_viewed'        => $db->query("SELECT title, views FROM listings ORDER BY views DESC LIMIT 1")->fetch_assoc(),
    ];
    respondSuccess(['data' => $data]);
}

function handleMonthly($db) {
    // Listings added per month (last 12 months)
    $props = $db->query("
        SELECT DATE_FORMAT(created_at,'%Y-%m') mo, COUNT(*) cnt
        FROM listings
        WHERE created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
        GROUP BY mo ORDER BY mo
    ")->fetch_all(MYSQLI_ASSOC);

    // Inquiries per month
    $inquiries = $db->query("
        SELECT DATE_FORMAT(created_at,'%Y-%m') mo, COUNT(*) cnt
        FROM inquiries
        WHERE created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
        GROUP BY mo ORDER BY mo
    ")->fetch_all(MYSQLI_ASSOC);

    // Users registered per month
    $users = $db->query("
        SELECT DATE_FORMAT(created_at,'%Y-%m') mo, COUNT(*) cnt
        FROM users
        WHERE created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
        GROUP BY mo ORDER BY mo
    ")->fetch_all(MYSQLI_ASSOC);

    respondSuccess(['properties' => $props, 'inquiries' => $inquiries, 'users' => $users]);
}

function handleTypes($db) {
    $types = $db->query("
        SELECT type, COUNT(*) cnt,
               SUM(CASE WHEN available_slots > 0 THEN 1 ELSE 0 END) available,
               SUM(CASE WHEN available_slots = 0 THEN 1 ELSE 0 END) occupied,
               AVG((price_min + price_max) / 2) avg_price
        FROM listings WHERE status='approved'
        GROUP BY type ORDER BY cnt DESC
    ")->fetch_all(MYSQLI_ASSOC);
    respondSuccess(['types' => $types]);
}

function handleBarangay($db) {
    $data = $db->query("
        SELECT b.name, COUNT(l.id) cnt,
               AVG((l.price_min + l.price_max) / 2) avg_price,
               SUM(CASE WHEN l.available_slots > 0 THEN 1 ELSE 0 END) available
        FROM barangays b
        LEFT JOIN listings l ON l.barangay_id = b.id AND l.status='approved'
        GROUP BY b.id, b.name
        HAVING cnt > 0
        ORDER BY cnt DESC LIMIT 10
    ")->fetch_all(MYSQLI_ASSOC);
    respondSuccess(['data' => $data]);
}

function handleActivity($db) {
    // Recent activity entries across listings, inquiries, users
    $props = $db->query("SELECT 'property' type, l.title label, u.name actor, l.created_at ts FROM listings l JOIN users u ON l.user_id=u.id ORDER BY l.created_at DESC LIMIT 7")->fetch_all(MYSQLI_ASSOC);
    $inqs  = $db->query("SELECT 'inquiry' type, l.title label, u.name actor, i.created_at ts FROM inquiries i JOIN listings l ON i.listing_id=l.id JOIN users u ON i.sender_id=u.id ORDER BY i.created_at DESC LIMIT 7")->fetch_all(MYSQLI_ASSOC);
    $revs  = $db->query("SELECT 'review' type, l.title label, u.name actor, r.created_at ts FROM reviews r JOIN listings l ON r.listing_id=l.id JOIN users u ON r.user_id=u.id ORDER BY r.created_at DESC LIMIT 6")->fetch_all(MYSQLI_ASSOC);

    $all = array_merge($props, $inqs, $revs);
    usort($all, fn($a, $b) => strtotime($b['ts']) - strtotime($a['ts']));

    respondSuccess(['activity' => array_slice($all, 0, 20)]);
}
