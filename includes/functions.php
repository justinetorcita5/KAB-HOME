<?php
// includes/functions.php - Reusable helper functions

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/auth.php';

function url(string $path = ''): string {
    // Auto-detect base path
    $scriptName = $_SERVER['SCRIPT_NAME']; // e.g. /kab-home/index.php
    $base = str_replace('\\', '/', dirname($scriptName));
    if ($base === '/') $base = '';
    
    // If we are in a subdirectory like /admin or /api, go up one level
    $base = preg_replace('/\/(admin|api|dashboard|backend|includes)$/', '', $base);
    
    return $base . '/' . ltrim($path, '/');
}

function h(string $str): string {
    return htmlspecialchars($str, ENT_QUOTES, 'UTF-8');
}

function formatPrice(float $price): string {
    return '₱' . number_format($price, 0);
}

function formatPriceRange(float $min, float $max): string {
    if ($min === $max) return formatPrice($min) . '/mo';
    return formatPrice($min) . ' - ' . formatPrice($max) . '/mo';
}

function getListingTypeBadge(string $type): string {
    $map = [
        'boarding_house' => ['label' => 'Boarding House', 'class' => 'luxury-heading', 'style' => 'background: rgba(191, 149, 63, 0.15); color: #d4af37; border: 1px solid rgba(191, 149, 63, 0.25);'],
        'apartment'      => ['label' => 'Apartment',      'class' => 'luxury-heading', 'style' => 'background: rgba(139, 92, 246, 0.15); color: #c4b5fd; border: 1px solid rgba(139, 92, 246, 0.25);'],
        'bedspace'       => ['label' => 'Bedspace',        'class' => 'luxury-heading', 'style' => 'background: rgba(16, 185, 129, 0.15); color: #6ee7b7; border: 1px solid rgba(16, 185, 129, 0.25);'],
    ];
    $info = $map[$type] ?? ['label' => ucfirst($type), 'class' => 'luxury-heading', 'style' => 'background: rgba(107, 114, 128, 0.15); color: rgba(255, 255, 255, 0.6); border: 1px solid rgba(107, 114, 128, 0.25);'];
    return '<span class="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ' . $info['class'] . '" style="' . $info['style'] . '">' . $info['label'] . '</span>';
}

function getListingTypeColor(string $type): string {
    switch ($type) {
        case 'boarding_house': return '#1a56db';
        case 'apartment':      return '#7c3aed';
        case 'bedspace':       return '#059669';
        default:               return '#6b7280';
    }
}

function getAmenityIcon(string $amenity): string {
    $icons = [
        'wifi'        => 'fa-wifi',
        'aircon'      => 'fa-snowflake',
        'parking'     => 'fa-car',
        'water'       => 'fa-droplet',
        'electric'    => 'fa-bolt',
        'kitchen'     => 'fa-utensils',
        'laundry'     => 'fa-shirt',
        'cctv'        => 'fa-video',
        'security'    => 'fa-shield-halved',
        'meals'       => 'fa-bowl-food',
        'garden'      => 'fa-seedling',
        'pet_friendly'=> 'fa-paw',
        'furnished'   => 'fa-couch',
    ];
    return $icons[$amenity] ?? 'fa-check';
}

function getAmenityLabel(string $amenity): string {
    $labels = [
        'wifi'        => 'WiFi',
        'aircon'      => 'Air-con',
        'parking'     => 'Parking',
        'water'       => 'Water',
        'electric'    => 'Electric',
        'kitchen'     => 'Kitchen',
        'laundry'     => 'Laundry',
        'cctv'        => 'CCTV',
        'security'    => 'Security',
        'meals'       => 'Meals',
        'garden'      => 'Garden',
        'pet_friendly'=> 'Pet Friendly',
        'furnished'   => 'Furnished',
    ];
    return $labels[$amenity] ?? ucfirst($amenity);
}

function getPrimaryImage(int $listingId): string {
    $db = getDB();
    $stmt = $db->prepare("SELECT image_path FROM listing_images WHERE listing_id = ? AND is_primary = 1 LIMIT 1");
    $stmt->execute([$listingId]);
    $row = $stmt->fetch();
    if ($row) return $row['image_path'];
    $stmt2 = $db->prepare("SELECT image_path FROM listing_images WHERE listing_id = ? ORDER BY sort_order LIMIT 1");
    $stmt2->execute([$listingId]);
    $row2 = $stmt2->fetch();
    return $row2 ? $row2['image_path'] : 'https://placehold.co/800x500/e5e7eb/9ca3af?text=No+Image';
}

function getListingImages(int $listingId): array {
    $db = getDB();
    $stmt = $db->prepare("SELECT * FROM listing_images WHERE listing_id = ? ORDER BY is_primary DESC, sort_order ASC");
    $stmt->execute([$listingId]);
    return $stmt->fetchAll();
}

function getAvgRating(int $listingId): float {
    $db = getDB();
    $stmt = $db->prepare("SELECT AVG(rating) as avg_rating, COUNT(*) as total FROM reviews WHERE listing_id = ?");
    $stmt->execute([$listingId]);
    $row = $stmt->fetch();
    return round((float)($row['avg_rating'] ?? 0), 1);
}

function getReviewCount(int $listingId): int {
    $db = getDB();
    $stmt = $db->prepare("SELECT COUNT(*) FROM reviews WHERE listing_id = ?");
    $stmt->execute([$listingId]);
    return (int)$stmt->fetchColumn();
}

function renderStars(float $rating, bool $small = false): string {
    $size = $small ? 'text-xs' : 'text-sm';
    $html = '<div class="flex items-center gap-0.5 ' . $size . '">';
    for ($i = 1; $i <= 5; $i++) {
        if ($i <= $rating) {
            $html .= '<i class="fa-solid fa-star text-amber-400"></i>';
        } elseif ($i - 0.5 <= $rating) {
            $html .= '<i class="fa-solid fa-star-half-stroke text-amber-400"></i>';
        } else {
            $html .= '<i class="fa-regular fa-star" style="color: rgba(255, 255, 255, 0.2);"></i>';
        }
    }
    $html .= '</div>';
    return $html;
}

function isNewListing(string $createdAt): bool {
    $created = new DateTime($createdAt);
    $now = new DateTime();
    return $now->diff($created)->days <= 7;
}

function isFavorited(int $listingId): bool {
    if (!isLoggedIn()) return false;
    $db = getDB();
    $stmt = $db->prepare("SELECT id FROM favorites WHERE user_id = ? AND listing_id = ?");
    $stmt->execute([$_SESSION['user_id'], $listingId]);
    return (bool)$stmt->fetch();
}

function getFeaturedListings(int $limit = 6): array {
    $db = getDB();
    $stmt = $db->prepare("
        SELECT l.*, u.name as landlord_name, u.is_verified as landlord_verified,
               (SELECT image_path FROM listing_images WHERE listing_id = l.id AND is_primary = 1 LIMIT 1) as primary_image,
               (SELECT AVG(rating) FROM reviews WHERE listing_id = l.id) as avg_rating,
               (SELECT COUNT(*) FROM reviews WHERE listing_id = l.id) as review_count
        FROM listings l
        JOIN users u ON l.user_id = u.id
        WHERE l.status = 'approved' AND l.is_featured = 1
        ORDER BY l.views DESC
        LIMIT ?
    ");
    $stmt->execute([$limit]);
    return $stmt->fetchAll();
}

function getAllBarangays(): array {
    $db = getDB();
    $stmt = $db->query("SELECT * FROM barangays ORDER BY name ASC");
    return $stmt->fetchAll();
}

function getTotalStats(): array {
    $db = getDB();
    $listings = $db->query("SELECT COUNT(*) FROM listings WHERE status = 'approved'")->fetchColumn();
    $barangays = $db->query("SELECT COUNT(DISTINCT barangay_id) FROM listings WHERE status = 'approved'")->fetchColumn();
    $inquiries = $db->query("SELECT COUNT(*) FROM inquiries")->fetchColumn();
    return [
        'listings'  => (int)$listings,
        'barangays' => (int)$barangays,
        'inquiries' => (int)$inquiries,
    ];
}

function incrementViews(int $listingId): void {
    $db = getDB();
    $stmt = $db->prepare("UPDATE listings SET views = views + 1 WHERE id = ?");
    $stmt->execute([$listingId]);
}

function getListingById(int $id): ?array {
    $db = getDB();
    try {
        $stmt = $db->prepare("
            SELECT l.*, u.name as landlord_name, u.phone as landlord_phone, 
                   u.is_verified as landlord_verified
            FROM listings l
            JOIN users u ON l.user_id = u.id
            WHERE l.id = ?
        ");
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        if ($row) {
            if (isset($row['amenities']) && is_string($row['amenities'])) {
                $row['amenities'] = json_decode($row['amenities'], true) ?? [];
            }
            // Add rating and count separately to avoid complex join issues
            $row['avg_rating'] = getAvgRating($id);
            $row['review_count'] = getReviewCount($id);
        }
        return $row ?: null;
    } catch (Throwable $e) {
        return null;
    }
}

function getAvgPriceByBarangay(string $barangay): float {
    $db = getDB();
    $stmt = $db->prepare("SELECT AVG((price_min + price_max) / 2) FROM listings WHERE barangay = ? AND status = 'approved'");
    $stmt->execute([$barangay]);
    return (float)$stmt->fetchColumn();
}

function sanitizeFilename(string $filename): string {
    $ext = strtolower(pathinfo($filename, PATHINFO_EXTENSION));
    return bin2hex(random_bytes(16)) . '.' . $ext;
}

function validateImageUpload(array $file): array {
    $allowed = ['jpg', 'jpeg', 'png', 'webp'];
    $maxSize = 2 * 1024 * 1024; // 2MB
    $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    
    if ($file['error'] !== UPLOAD_ERR_OK) {
        return ['valid' => false, 'error' => 'Upload error occurred.'];
    }
    if (!in_array($ext, $allowed)) {
        return ['valid' => false, 'error' => 'Only JPG, PNG, and WebP images are allowed.'];
    }
    if ($file['size'] > $maxSize) {
        return ['valid' => false, 'error' => 'Image must be under 2MB.'];
    }
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $mime = finfo_file($finfo, $file['tmp_name']);
    finfo_close($finfo);
    $allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!in_array($mime, $allowedMimes)) {
        return ['valid' => false, 'error' => 'Invalid image file type.'];
    }
    return ['valid' => true, 'ext' => $ext];
}

function checkInquiryRateLimit(): bool {
    if (!isset($_SESSION['inquiry_count'])) {
        $_SESSION['inquiry_count'] = 0;
        $_SESSION['inquiry_reset'] = time() + 3600;
    }
    if (time() > $_SESSION['inquiry_reset']) {
        $_SESSION['inquiry_count'] = 0;
        $_SESSION['inquiry_reset'] = time() + 3600;
    }
    if ($_SESSION['inquiry_count'] >= 3) return false;
    $_SESSION['inquiry_count']++;
    return true;
}

function timeAgo(string $datetime): string {
    $now  = new DateTime();
    $then = new DateTime($datetime);
    $diff = $now->diff($then);
    if ($diff->y > 0) return $diff->y . ' year' . ($diff->y > 1 ? 's' : '') . ' ago';
    if ($diff->m > 0) return $diff->m . ' month' . ($diff->m > 1 ? 's' : '') . ' ago';
    if ($diff->d > 0) return $diff->d . ' day' . ($diff->d > 1 ? 's' : '') . ' ago';
    if ($diff->h > 0) return $diff->h . ' hour' . ($diff->h > 1 ? 's' : '') . ' ago';
    if ($diff->i > 0) return $diff->i . ' min ago';
    return 'Just now';
}
