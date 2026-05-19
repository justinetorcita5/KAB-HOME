<?php
// includes/dashboard-sidebar.php
// Professional sidebar for Landlord & Admin dashboards
// Required variables: $sidebarUser (current user array), $sidebarActive (current page slug)

$sidebarUser = $sidebarUser ?? getCurrentUser();
$sidebarActive = $sidebarActive ?? '';

$role = $sidebarUser['role'] ?? 'landlord';
$initials = strtoupper(substr($sidebarUser['name'] ?? 'U', 0, 2));
$firstName = explode(' ', $sidebarUser['name'] ?? 'User')[0];
?>

<!-- Mobile Overlay -->
<div class="sidebar-overlay" id="sidebarOverlay" onclick="closeSidebar()"></div>

<!-- Sidebar -->
<aside class="sidebar-container fixed top-0 left-0 z-50 w-72 h-screen bg-gradient-to-b from-slate-900 via-slate-900 to-slate-800 flex flex-col shadow-2xl" id="dashboardSidebar">
  
  <!-- User Profile Header -->
  <div class="p-5 border-b border-white/10">
    <div class="flex items-center gap-3">
      <div class="relative">
        <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold text-base shadow-lg shadow-blue-500/25">
          <?= $initials ?>
        </div>
        <?php if ($role === 'admin'): ?>
        <div class="absolute -top-1 -right-1 w-4 h-4 bg-amber-500 rounded-full flex items-center justify-center">
          <i class="fa-solid fa-shield text-white" style="font-size:8px;"></i>
        </div>
        <?php else: ?>
        <div class="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 <?= $sidebarUser['is_verified'] ? 'bg-green-500' : 'bg-gray-400' ?> rounded-full border-2 border-slate-900"></div>
        <?php endif; ?>
      </div>
      <div class="flex-1 min-w-0">
        <div class="font-semibold text-white text-base truncate"><?= h($sidebarUser['name']) ?></div>
        <div class="flex items-center gap-1.5 mt-0.5">
          <span class="text-xs text-slate-400"><?= h(ucfirst($role)) ?></span>
          <?php if ($role === 'landlord' && !empty($sidebarUser['is_verified'])): ?>
          <i class="fa-solid fa-circle-check text-blue-400" style="font-size:10px;"></i>
          <?php endif; ?>
        </div>
      </div>
    </div>
  </div>

  <!-- Navigation -->
  <nav class="flex-1 overflow-y-auto py-4 px-3">
    
    <?php if ($role === 'landlord'): ?>
      <!-- Main Section -->
      <div class="sidebar-label">Main</div>
      
      <a href="<?= url('/dashboard/index.php') ?>" class="sidebar-link <?= $sidebarActive === 'dashboard' ? 'active' : '' ?>">
        <i class="fa-solid fa-gauge-high sidebar-icon"></i>
        Dashboard
      </a>
      
      <a href="<?= url('/dashboard/add-listing.php') ?>" class="sidebar-link <?= $sidebarActive === 'add-listing' ? 'active' : '' ?>">
        <i class="fa-solid fa-circle-plus sidebar-icon"></i>
        Add Listing
      </a>
      
      <a href="<?= url('/dashboard/manage-listings.php') ?>" class="sidebar-link <?= $sidebarActive === 'manage-listings' ? 'active' : '' ?>">
        <i class="fa-solid fa-layer-group sidebar-icon"></i>
        My Listings
        <?php
        $tempDb = getDB();
        $stmt = $tempDb->prepare("SELECT COUNT(*) FROM listings WHERE user_id = ? AND status = 'pending'");
        $stmt->execute([$sidebarUser['id']]);
        $pendingCount = (int)$stmt->fetchColumn();
        if ($pendingCount > 0): ?>
        <span class="sidebar-badge bg-amber-500/20 text-amber-400"><?= $pendingCount ?></span>
        <?php endif; ?>
      </a>
      
      <a href="<?= url('/dashboard/inquiries.php') ?>" class="sidebar-link <?= $sidebarActive === 'inquiries' ? 'active' : '' ?>">
        <i class="fa-solid fa-envelope sidebar-icon"></i>
        Inquiries
        <?php
        $stmt = $tempDb->prepare("SELECT COUNT(*) FROM inquiries WHERE landlord_id = ? AND status = 'new'");
        $stmt->execute([$sidebarUser['id']]);
        $newInq = (int)$stmt->fetchColumn();
        if ($newInq > 0): ?>
        <span class="sidebar-badge bg-red-500/20 text-red-400"><?= $newInq ?></span>
        <?php endif; ?>
      </a>
      
      <div class="sidebar-divider"></div>
      <div class="sidebar-label">Property</div>
      
      <a href="<?= url('/dashboard/favorites.php') ?>" class="sidebar-link <?= $sidebarActive === 'favorites' ? 'active' : '' ?>">
        <i class="fa-solid fa-heart sidebar-icon"></i>
        Saved Properties
      </a>
      
      <a href="<?= url('/dashboard/settings.php') ?>" class="sidebar-link <?= $sidebarActive === 'settings' ? 'active' : '' ?>">
        <i class="fa-solid fa-gear sidebar-icon"></i>
        Settings
      </a>

    <?php elseif ($role === 'admin'): ?>
      <!-- Main Section -->
      <div class="sidebar-label">Admin Panel</div>
      
      <a href="<?= url('/admin/index.php') ?>" class="sidebar-link <?= $sidebarActive === 'admin-dashboard' ? 'active' : '' ?>">
        <i class="fa-solid fa-gauge-high sidebar-icon"></i>
        Dashboard
      </a>
      
      <a href="<?= url('/admin/listings.php') ?>" class="sidebar-link <?= $sidebarActive === 'admin-listings' ? 'active' : '' ?>">
        <i class="fa-solid fa-building sidebar-icon"></i>
        All Listings
        <?php
        $tempDb = getDB();
        $stmt = $tempDb->prepare("SELECT COUNT(*) FROM listings WHERE status = 'pending'");
        $stmt->execute();
        $pendingCount = (int)$stmt->fetchColumn();
        if ($pendingCount > 0): ?>
        <span class="sidebar-badge bg-amber-500/20 text-amber-400"><?= $pendingCount ?></span>
        <?php endif; ?>
      </a>
      
      <a href="<?= url('/admin/users.php') ?>" class="sidebar-link <?= $sidebarActive === 'admin-users' ? 'active' : '' ?>">
        <i class="fa-solid fa-users sidebar-icon"></i>
        Manage Users
      </a>
      
      <div class="sidebar-divider"></div>
      <div class="sidebar-label">Moderation</div>
      
      <a href="<?= url('/admin/inquiries.php') ?>" class="sidebar-link <?= $sidebarActive === 'admin-inquiries' ? 'active' : '' ?>">
        <i class="fa-solid fa-comments sidebar-icon"></i>
        Inquiries
      </a>
      
      <a href="<?= url('/admin/reviews.php') ?>" class="sidebar-link <?= $sidebarActive === 'admin-reviews' ? 'active' : '' ?>">
        <i class="fa-solid fa-star sidebar-icon"></i>
        Reviews
      </a>
      
      <a href="<?= url('/admin/reports.php') ?>" class="sidebar-link <?= $sidebarActive === 'admin-reports' ? 'active' : '' ?>">
        <i class="fa-solid fa-flag sidebar-icon"></i>
        Reports
      </a>
      
      <div class="sidebar-divider"></div>
      <div class="sidebar-label">System</div>
      
      <a href="<?= url('/admin/analytics.php') ?>" class="sidebar-link <?= $sidebarActive === 'admin-analytics' ? 'active' : '' ?>">
        <i class="fa-solid fa-chart-line sidebar-icon"></i>
        Analytics
      </a>
      
      <a href="<?= url('/admin/settings.php') ?>" class="sidebar-link <?= $sidebarActive === 'admin-settings' ? 'active' : '' ?>">
        <i class="fa-solid fa-sliders sidebar-icon"></i>
        Site Settings
      </a>
    <?php endif; ?>
  </nav>

  <!-- Footer -->
  <div class="p-4 border-t border-white/10">
    <div class="flex items-center gap-3 mb-3">
      <a href="<?= url('/index.php') ?>" class="flex-1 flex items-center justify-center gap-2 text-xs font-medium text-slate-400 hover:text-white transition py-2 rounded-lg hover:bg-white/5">
        <i class="fa-solid fa-arrow-up-right-from-square" style="font-size:10px;"></i>
        View Site
      </a>
      <a href="<?= url('/logout.php') ?>" class="flex-1 flex items-center justify-center gap-2 text-xs font-medium text-red-400 hover:text-red-300 transition py-2 rounded-lg hover:bg-red-500/10">
        <i class="fa-solid fa-right-from-bracket" style="font-size:10px;"></i>
        Logout
      </a>
    </div>
    <div class="text-center">
      <div class="text-xs text-slate-500">KAB-Home v1.0</div>
    </div>
  </div>
</aside>

<script>
function openSidebar() {
  document.getElementById('dashboardSidebar').classList.add('open');
  document.getElementById('sidebarOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeSidebar() {
  document.getElementById('dashboardSidebar').classList.remove('open');
  document.getElementById('sidebarOverlay').classList.remove('open');
  document.body.style.overflow = '';
}
</script>
