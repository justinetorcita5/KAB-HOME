<?php
// includes/header.php
require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/functions.php';
$currentUser = getCurrentUser();
$csrfToken   = generateCSRF();
$currentPath = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><?= h($pageTitle ?? 'KAB-Home — Find Your Home in Kabankalan City') ?></title>
  <meta name="description" content="<?= h($pageDesc ?? 'Find affordable boarding houses and apartments in Kabankalan City, Negros Occidental, Philippines.') ?>">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      theme: {
        extend: {
          colors: {
            primary: { DEFAULT: '#1a56db', 50: '#eff6ff', 100: '#dbeafe', 600: '#1a56db', 700: '#1e40af' },
          }
        }
      }
    }
  </script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600;1,700&family=Montserrat:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
  <style>
    @keyframes goldShimmer {
      0% { background-position: -200% center; }
      100% { background-position: 200% center; }
    }
    .logo-gold-shimmer {
      background: linear-gradient(90deg, #bf953f 0%, #fcf6ba 25%, #b38728 50%, #fcf6ba 75%, #bf953f 100%);
      background-size: 200% auto;
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      animation: goldShimmer 4s linear infinite;
      font-family: 'Montserrat', sans-serif;
      font-weight: 800;
      filter: drop-shadow(0 2px 6px rgba(191, 149, 63, 0.3));
    }
    .logo-gold-shimmer .logo-sub {
      background: linear-gradient(135deg, #d4af37 0%, #aa771c 50%, #8b6914 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      font-weight: 600;
    }
    .gold-icon { color: #d4af37; }
    .luxury-body { font-family: 'Lora', serif; }
    .luxury-heading { font-family: 'Montserrat', sans-serif; font-weight: 700; letter-spacing: 0.02em; }
    .gold-text-gradient {
      background: linear-gradient(135deg, #bf953f 0%, #fcf6ba 25%, #b38728 50%, #fbf5b7 75%, #aa771c 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    .gold-btn {
      background: linear-gradient(135deg, #bf953f 0%, #d4af37 30%, #aa771c 70%, #8b6914 100%);
      transition: all 0.4s ease;
      box-shadow: 0 4px 20px rgba(191, 149, 63, 0.3), inset 0 1px 0 rgba(252, 246, 186, 0.3);
    }
    .gold-btn:hover {
      background: linear-gradient(135deg, #d4af37 0%, #fcf6ba 30%, #bf953f 70%, #b38728 100%);
      box-shadow: 0 6px 28px rgba(191, 149, 63, 0.45), inset 0 1px 0 rgba(252, 246, 186, 0.4);
      transform: translateY(-2px);
    }
    .luxury-link {
      color: #d4af37;
      transition: all 0.3s ease;
      font-family: 'Lora', serif;
      font-style: italic;
    }
    .luxury-link:hover {
      color: #fcf6ba;
      text-shadow: 0 0 12px rgba(191, 149, 63, 0.5);
    }
    .luxury-card {
      background: rgba(20, 20, 20, 0.6) !important;
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border: 1px solid rgba(191, 149, 63, 0.2) !important;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(191, 149, 63, 0.1);
    }
  </style>
  <link rel="stylesheet" href="<?= url('/assets/css/custom.css') ?>">
  <?= $extraHead ?? '' ?>
</head>
<body class="bg-gray-50 text-gray-900 font-sans<?= strpos($currentPath, '/dashboard') === 0 || strpos($currentPath, '/admin') === 0 ? ' dashboard-bg' : '' ?>">

<!-- NAVBAR -->
<nav class="bg-white/85 backdrop-blur-xl sticky top-0 z-50 border-b border-gray-200 shadow-sm" style="height:64px;">
  <div class="max-w-7xl mx-auto px-4 h-full flex items-center justify-between">
    <!-- Logo -->
    <a href="<?= url('/index.php') ?>" class="flex items-center gap-2 text-2xl">
      <img src="<?= url('/assets/uploads/kabhome.png') ?>" style="width: 80px; height: auto; filter: drop-shadow(0 2px 8px rgba(191, 149, 63, 0.4));">
      <span class="logo-gold-shimmer">KAB<span class="logo-sub">-HOME</span></span>
    </a>

    <!-- Desktop Nav Links -->
    <div class="hidden md:flex items-center gap-4 font-medium" style="font-size:20px;">
      <a href="<?= url('/index.php') ?>" class="<?= str_contains($currentPath, 'index') || $currentPath === '/' ? 'text-blue-600 bg-blue-50' : 'text-gray-700 hover:text-blue-600' ?> transition-all duration-300 rounded-xl px-4 py-2">Home</a>
      <a href="<?= url('/map.php') ?>" class="<?= str_contains($currentPath, 'map') ? 'text-blue-600 bg-blue-50' : 'text-gray-700 hover:text-blue-600' ?> transition-all duration-300 rounded-xl px-4 py-2">Map Finder</a>
      <a href="<?= url('/listings.php') ?>" class="<?= str_contains($currentPath, 'listings') ? 'text-blue-600 bg-blue-50' : 'text-gray-700 hover:text-blue-600' ?> transition-all duration-300 rounded-xl px-4 py-2">Browse</a>
    </div>

    <!-- Auth Buttons -->
    <div class="flex items-center gap-3">
      <?php if ($currentUser): ?>
        <div class="relative group hidden md:block">
          <button class="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-blue-600 transition">
            <div class="w-8 h-8 rounded-full bg-blue-100 border border-blue-200 flex items-center justify-center text-blue-600 font-bold text-xs">
              <?= strtoupper(substr($currentUser['name'], 0, 2)) ?>
            </div>
            <span><?= h(explode(' ', $currentUser['name'])[0]) ?></span>
            <i class="fa-solid fa-chevron-down text-xs"></i>
          </button>
          <div class="absolute right-0 top-full mt-2 w-48 bg-white/95 backdrop-blur-xl rounded-xl shadow-lg border border-gray-200 py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
            <?php if ($currentUser['role'] === 'landlord'): ?>
              <a href="<?= url('/dashboard/index.php') ?>" class="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700">Dashboard</a>
              <a href="<?= url('/dashboard/add-listing.php') ?>" class="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700">Add Listing</a>
            <?php elseif ($currentUser['role'] === 'admin'): ?>
              <a href="<?= url('/admin/index.php') ?>" class="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700">Admin Panel</a>
            <?php endif; ?>
            <hr class="my-1 border-gray-200">
            <a href="<?= url('/logout.php') ?>" class="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50">Logout</a>
          </div>
        </div>
      <?php else: ?>
        <a href="<?= url('/login.php') ?>" class="hidden md:inline-flex items-center gap-1 text-sm font-medium text-slate-700 hover:text-blue-600 transition-all duration-300 rounded-xl px-4 py-2 border border-slate-200 bg-white/90 shadow-sm">
          <i class="fa-solid fa-right-to-bracket"></i> Login
        </a>
        <a href="<?= url('/register.php') ?>" class="inline-flex items-center gap-1 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-xl px-4 py-2 transition-all duration-300 shadow-sm">
          <i class="fa-solid fa-user-plus"></i> <span class="hidden sm:inline">Register</span>
        </a>
      <?php endif; ?>

      <!-- Mobile Menu Toggle -->
      <button id="mobileMenuBtn" class="md:hidden text-gray-700 hover:text-blue-600 p-1">
        <i class="fa-solid fa-bars text-xl"></i>
      </button>
    </div>
  </div>

  <!-- Mobile Menu -->
  <div id="mobileMenu" class="hidden md:hidden bg-white/95 backdrop-blur-xl border-t border-gray-200 px-4 py-3 space-y-2 shadow-md">
    <a href="<?= url('/index.php') ?>" class="block py-2 text-slate-700 hover:text-blue-600 font-medium">Home</a>
    <a href="<?= url('/map.php') ?>" class="block py-2 text-slate-700 hover:text-blue-600 font-medium">Map Finder</a>
    <a href="<?= url('/listings.php') ?>" class="block py-2 text-slate-700 hover:text-blue-600 font-medium">Browse Listings</a>
    <?php if ($currentUser): ?>
      <?php if ($currentUser['role'] === 'landlord'): ?>
        <a href="<?= url('/dashboard/index.php') ?>" class="block py-2 text-slate-700 hover:text-blue-600 font-medium">Dashboard</a>
      <?php elseif ($currentUser['role'] === 'admin'): ?>
        <a href="<?= url('/admin/index.php') ?>" class="block py-2 text-slate-700 hover:text-blue-600 font-medium">Admin Panel</a>
      <?php endif; ?>
      <a href="<?= url('/logout.php') ?>" class="block py-2 text-red-600 font-medium">Logout</a>
    <?php else: ?>
      <a href="<?= url('/login.php') ?>" class="block py-2 text-slate-700 hover:text-blue-600 font-medium">Login</a>
      <a href="<?= url('/register.php') ?>" class="block py-2 text-blue-600 font-semibold">Register Free</a>
    <?php endif; ?>
  </div>
</nav>

<script>
document.getElementById('mobileMenuBtn')?.addEventListener('click', function() {
  document.getElementById('mobileMenu').classList.toggle('hidden');
});
</script>
