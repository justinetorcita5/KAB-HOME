<?php
// backend/api/report.php
// Generates an HTML report page for printing/saving as PDF

require_once __DIR__ . '/../config/helpers.php';

$user = requireAuth(['admin', 'landlord', 'owner']);
$db   = getMysqliDB();
$type = $_GET['type'] ?? 'properties';

// Override content-type for HTML output
header('Content-Type: text/html; charset=utf-8');

// Fetch data
if ($type === 'properties') {
    if ($user['role'] === 'admin') {
        $rows = $db->query("SELECT p.*, u.name owner_name, b.name barangay_name FROM listings p LEFT JOIN users u ON p.user_id=u.id LEFT JOIN barangays b ON p.barangay_id=b.id ORDER BY p.created_at DESC")->fetch_all(MYSQLI_ASSOC);
    } else {
        $uid = $user['id'];
        $stmt = $db->prepare("SELECT p.*, u.name owner_name, b.name barangay_name FROM listings p LEFT JOIN users u ON p.user_id=u.id LEFT JOIN barangays b ON p.barangay_id=b.id WHERE p.user_id=? ORDER BY p.created_at DESC");
        $stmt->bind_param('i', $uid);
        $stmt->execute();
        $rows = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
    }
    $title = 'Listings Report';
} elseif ($type === 'inquiries') {
    if ($user['role'] === 'admin') {
        $rows = $db->query("SELECT i.*, p.title prop_title, u.name tenant_name, u2.name owner_name FROM inquiries i JOIN listings p ON i.listing_id=p.id JOIN users u ON i.sender_id=u.id JOIN users u2 ON p.user_id=u2.id ORDER BY i.created_at DESC")->fetch_all(MYSQLI_ASSOC);
    } else {
        $uid = $user['id'];
        $stmt = $db->prepare("SELECT i.*, p.title prop_title, u.name tenant_name FROM inquiries i JOIN listings p ON i.listing_id=p.id JOIN users u ON i.sender_id=u.id WHERE p.user_id=? ORDER BY i.created_at DESC");
        $stmt->bind_param('i', $uid);
        $stmt->execute();
        $rows = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
    }
    $title = 'Inquiries Report';
} elseif ($type === 'users' && $user['role'] === 'admin') {
    $rows = $db->query("SELECT id, name, email, phone, role, is_banned, created_at FROM users ORDER BY role, created_at DESC")->fetch_all(MYSQLI_ASSOC);
    $title = 'Users Report';
} else {
    die('Unauthorized or invalid report type.');
}

$date = date('F d, Y');
$totalRows = count($rows);

function ph($v) { return '₱' . number_format((float)$v, 2); }
function fd($d) { return $d ? date('M d, Y', strtotime($d)) : '-'; }
function esc($s) { return htmlspecialchars($s ?? '', ENT_QUOTES, 'UTF-8'); }

?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>KAB-HOME — <?= esc($title) ?></title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Plus Jakarta Sans', sans-serif; font-size: 12px; color: #1A2332; background: #fff; }
  .page { width: 100%; max-width: 1000px; margin: 0 auto; padding: 32px; }
  .header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 28px; padding-bottom: 16px; border-bottom: 3px solid #1B4F8A; }
  .brand { display: flex; align-items: center; gap: 10px; }
  .brand-icon { width: 36px; height: 36px; background: #1B4F8A; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: white; font-size: 1.1rem; }
  .brand-name { font-size: 1.4rem; font-weight: 800; color: #1B4F8A; }
  .brand-name span { color: #F59E0B; }
  .report-info { text-align: right; }
  .report-info h2 { font-size: 1.1rem; font-weight: 800; color: #1B4F8A; }
  .report-info p { color: #64748B; font-size: 0.8rem; }
  .summary { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 24px; }
  .sum-card { background: #F0F4F8; border-radius: 10px; padding: 14px; text-align: center; }
  .sum-card h3 { font-size: 1.5rem; font-weight: 800; color: #1B4F8A; }
  .sum-card p { font-size: 0.75rem; color: #64748B; font-weight: 600; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
  thead tr { background: #1B4F8A; }
  thead th { padding: 10px 12px; text-align: left; color: white; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; }
  tbody tr { border-bottom: 1px solid #E2E8F0; }
  tbody tr:nth-child(even) { background: #F8FAFC; }
  tbody td { padding: 9px 12px; font-size: 0.8rem; }
  .badge { display: inline-block; padding: 2px 8px; border-radius: 20px; font-size: 0.7rem; font-weight: 700; }
  .badge-available { background: #D1FAE5; color: #065F46; }
  .badge-occupied  { background: #FEE2E2; color: #991B1B; }
  .badge-pending   { background: #EDE9FE; color: #5B21B6; }
  .badge-tenant    { background: #DBEAFE; color: #1E40AF; }
  .badge-owner     { background: #FEF3C7; color: #92400E; }
  .badge-admin     { background: #D1FAE5; color: #065F46; }
  .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid #E2E8F0; display: flex; justify-content: space-between; color: #94A3B8; font-size: 0.72rem; }
  @media print {
    body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .no-print { display: none !important; }
    .page { padding: 16px; }
  }
  .print-btn { background: #1B4F8A; color: white; border: none; padding: 10px 22px; border-radius: 8px; cursor: pointer; font-size: 0.875rem; font-weight: 700; margin-bottom: 20px; }
  .print-btn:hover { background: #0F2E5C; }
</style>
</head>
<body>
<div class="page">
  <div class="no-print" style="margin-bottom:16px">
    <button class="print-btn" onclick="window.print()">🖨️ Print / Save as PDF</button>
    <button class="print-btn" style="background:#64748B;margin-left:8px" onclick="window.close()">✕ Close</button>
  </div>

  <div class="header">
    <div class="brand">
      <div class="brand-icon">🏠</div>
      <div class="brand-name">KAB-<span>HOME</span></div>
    </div>
    <div class="report-info">
      <h2><?= esc($title) ?></h2>
      <p>Kabankalan City, Negros Occidental</p>
      <p>Generated: <?= $date ?></p>
    </div>
  </div>

<?php if ($type === 'properties'): ?>
  <?php
    $avail = count(array_filter($rows, fn($r) => $r['status'] === 'approved' && $r['available_slots'] > 0));
    $occ   = count(array_filter($rows, fn($r) => $r['status'] === 'approved' && $r['available_slots'] == 0));
    $pend  = count(array_filter($rows, fn($r) => $r['status'] === 'pending'));
  ?>
  <div class="summary">
    <div class="sum-card"><h3><?= $totalRows ?></h3><p>Total Listings</p></div>
    <div class="sum-card"><h3><?= $avail ?></h3><p>Available</p></div>
    <div class="sum-card"><h3><?= $pend ?></h3><p>Pending Approval</p></div>
  </div>
  <table>
    <thead><tr>
      <th>#</th><th>Title</th><th>Owner</th><th>Type</th>
      <th>Barangay</th><th>Price/mo</th><th>Status</th><th>Listed</th>
    </tr></thead>
    <tbody>
      <?php foreach ($rows as $i => $r): ?>
      <tr>
        <td><?= $i+1 ?></td>
        <td><strong><?= esc($r['title']) ?></strong></td>
        <td><?= esc($r['owner_name'] ?? '-') ?></td>
        <td><?= ucfirst(str_replace('_',' ',$r['type'])) ?></td>
        <td><?= esc($r['barangay_name'] ?? '-') ?></td>
        <td><?= ph($r['price_min']) ?></td>
        <td><span class="badge badge-<?= $r['status'] === 'approved' ? 'available' : ($r['status'] === 'pending' ? 'pending' : 'occupied') ?>"><?= ucfirst($r['status']) ?></span></td>
        <td><?= fd($r['created_at']) ?></td>
      </tr>
      <?php endforeach; ?>
    </tbody>
  </table>

<?php elseif ($type === 'inquiries'): ?>
  <?php
    $replied = count(array_filter($rows, fn($r) => $r['status'] === 'replied'));
    $new  = count(array_filter($rows, fn($r) => $r['status'] === 'new'));
  ?>
  <div class="summary">
    <div class="sum-card"><h3><?= $totalRows ?></h3><p>Total Inquiries</p></div>
    <div class="sum-card"><h3><?= $new ?></h3><p>New</p></div>
    <div class="sum-card"><h3><?= $replied ?></h3><p>Replied</p></div>
  </div>
  <table>
    <thead><tr>
      <th>#</th><th>Property</th><th>Tenant</th>
      <?php if ($user['role'] === 'admin'): ?><th>Owner</th><?php endif; ?>
      <th>Move-in Date</th><th>Status</th><th>Date Sent</th>
    </tr></thead>
    <tbody>
      <?php foreach ($rows as $i => $r): ?>
      <tr>
        <td><?= $i+1 ?></td>
        <td><?= esc($r['prop_title']) ?></td>
        <td><?= esc($r['tenant_name']) ?></td>
        <?php if ($user['role'] === 'admin'): ?><td><?= esc($r['owner_name'] ?? '-') ?></td><?php endif; ?>
        <td><?= fd($r['move_in_date']) ?></td>
        <td><span class="badge badge-<?= $r['status'] === 'replied' ? 'available' : ($r['status']==='new'?'pending':'occupied') ?>"><?= ucfirst($r['status']) ?></span></td>
        <td><?= fd($r['created_at']) ?></td>
      </tr>
      <?php endforeach; ?>
    </tbody>
  </table>

<?php elseif ($type === 'users'): ?>
  <?php
    $owners  = count(array_filter($rows, fn($r) => $r['role'] === 'landlord'));
    $tenants = count(array_filter($rows, fn($r) => $r['role'] === 'tenant'));
  ?>
  <div class="summary">
    <div class="sum-card"><h3><?= $totalRows ?></h3><p>Total Users</p></div>
    <div class="sum-card"><h3><?= $owners ?></h3><p>Landlords</p></div>
    <div class="sum-card"><h3><?= $tenants ?></h3><p>Tenants</p></div>
  </div>
  <table>
    <thead><tr><th>#</th><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Status</th><th>Joined</th></tr></thead>
    <tbody>
      <?php foreach ($rows as $i => $r): ?>
      <tr>
        <td><?= $i+1 ?></td>
        <td><strong><?= esc($r['name']) ?></strong></td>
        <td><?= esc($r['email']) ?></td>
        <td><?= esc($r['phone'] ?? '-') ?></td>
        <td><span class="badge badge-<?= $r['role'] === 'landlord' ? 'owner' : $r['role'] ?>"><?= ucfirst($r['role'] === 'landlord' ? 'landlord' : $r['role']) ?></span></td>
        <td><?= !$r['is_banned'] ? '<span class="badge badge-available">Active</span>' : '<span class="badge badge-occupied">Banned</span>' ?></td>
        <td><?= fd($r['created_at']) ?></td>
      </tr>
      <?php endforeach; ?>
    </tbody>
  </table>
<?php endif; ?>

  <div class="footer">
    <span>KAB-HOME — Kabankalan City Boarding House & Apartment Finder</span>
    <span>Total records: <?= $totalRows ?> | <?= $date ?></span>
  </div>
</div>
</body>
</html>
