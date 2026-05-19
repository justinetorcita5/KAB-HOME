<?php // includes/footer.php
$extraFooterStyles = <<<HTML
<link href="https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600;1,700&family=Montserrat:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
<style>
  .footer-heading { font-family: 'Montserrat', sans-serif; font-weight: 700; letter-spacing: 0.02em; color: #111827; }
  .footer-text { color: rgba(17, 24, 39, 0.7); }
  .footer-link { color: #1d4ed8; transition: color 0.3s ease; }
  .footer-link:hover { color: #2563eb; }
  .footer-card { background: rgba(255, 255, 255, 0.72); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); border: 1px solid rgba(148, 163, 184, 0.18); }
</style>
HTML;
echo $extraFooterStyles;
// If $noFooter is set, just close body/html without the footer
if (!empty($noFooter)): ?>
</body>
</html>
<?php else: ?>
<footer class="mt-16 bg-white/90 backdrop-blur-xl border-t border-gray-200">
  <div class="max-w-7xl mx-auto px-4 py-12">
    <div class="grid grid-cols-1 md:grid-cols-4 gap-8">
      <!-- Brand -->
      <div class="md:col-span-1">
        <div class="flex items-center gap-3 mb-3">
          <a href="<?= url('/index.php') ?>"><img src="<?= url('/assets/uploads/kabhome.png') ?>" style="width: 90px; height: auto; filter: drop-shadow(0 2px 12px rgba(15, 23, 42, 0.2));"></a>
          <div>
            <p class="text-xl font-semibold text-slate-900">KAB-Home</p>
            <p class="text-sm text-slate-500">Find your ideal boarding house in Kabankalan City.</p>
          </div>
        </div>
        <p class="text-sm text-slate-600 leading-relaxed">
          A modern property finder for local boarding houses, apartments, and bedspaces.
        </p>
        <div class="flex items-center gap-3 mt-4 text-slate-500">
          <a href="#" class="hover:text-blue-600 transition"><i class="fa-brands fa-facebook text-lg"></i></a>
          <a href="#" class="hover:text-blue-600 transition"><i class="fa-brands fa-instagram text-lg"></i></a>
          <a href="#" class="hover:text-blue-600 transition"><i class="fa-brands fa-whatsapp text-lg"></i></a>
        </div>
      </div>

      <!-- Quick Links -->
      <div>
        <h4 class="text-lg font-semibold text-slate-900 mb-4">Quick Links</h4>
        <ul class="space-y-2 text-sm text-slate-600">
          <li><a href="<?= url('/index.php') ?>" class="hover:text-blue-600 transition">Home</a></li>
          <li><a href="<?= url('/map.php') ?>" class="hover:text-blue-600 transition">Map Finder</a></li>
          <li><a href="<?= url('/listings.php') ?>" class="hover:text-blue-600 transition">All Listings</a></li>
          <li><a href="<?= url('/register.php') ?>" class="hover:text-blue-600 transition">List Your Property</a></li>
        </ul>
      </div>

      <!-- Property Types -->
      <div>
        <h4 class="text-lg font-semibold text-slate-900 mb-4">Property Types</h4>
        <ul class="space-y-2 text-sm text-slate-600">
          <li><a href="<?= url('/listings.php?type=boarding_house') ?>" class="hover:text-blue-600 transition">Boarding Houses</a></li>
          <li><a href="<?= url('/listings.php?type=apartment') ?>" class="hover:text-blue-600 transition">Apartments</a></li>
          <li><a href="<?= url('/listings.php?type=bedspace') ?>" class="hover:text-blue-600 transition">Bedspace</a></li>
        </ul>
      </div>

      <!-- Contact -->
      <div>
        <h4 class="text-lg font-semibold text-slate-900 mb-4">Contact Us</h4>
        <ul class="space-y-3 text-sm text-slate-600">
          <li class="flex items-start gap-2">
            <i class="fa-solid fa-location-dot mt-0.5 text-blue-600"></i>
            <span>Kabankalan City, Negros Occidental, Philippines</span>
          </li>
          <li class="flex items-center gap-2">
            <i class="fa-solid fa-envelope text-blue-600"></i>
            <a href="mailto:info@kabhome.com" class="hover:text-blue-700 transition">info@kabhome.com</a>
          </li>
          <li class="flex items-center gap-2">
            <i class="fa-solid fa-phone text-blue-600"></i>
            <span>+63 900 000 0000</span>
          </li>
        </ul>
      </div>
    </div>

    <hr class="my-8 border-gray-200">
    <div class="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
      <p>&copy; <?= date('Y') ?> KAB-Home. All rights reserved.</p>
      <div class="flex items-center gap-2">
        <i class="fa-solid fa-map-location-dot text-blue-600"></i>
        <span>Serving Kabankalan City since 2024</span>
      </div>
    </div>
  </div>
</footer>
<?php endif; ?>
</body>
</html>
