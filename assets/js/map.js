/**
 * assets/js/map.js
 * KAB-Home Google Maps helper utilities
 * Main map logic is inline in map.php for easier PHP/JS data sharing.
 * This file contains shared utilities used across pages.
 */

// Debounce utility
function debounce(fn, delay) {
    let timer;
    return function (...args) {
        clearTimeout(timer);
        timer = setTimeout(() => fn.apply(this, args), delay);
    };
}

// Format Philippine Peso
function formatPHP(amount) {
    return '₱' + parseInt(amount).toLocaleString('en-PH');
}

// Get listing type color
function getTypeColor(type) {
    const colors = {
        boarding_house: '#1a56db',
        apartment:      '#7c3aed',
        bedspace:       '#059669',
    };
    return colors[type] || '#6b7280';
}

// Get listing type label
function getTypeLabel(type) {
    const labels = {
        boarding_house: 'Boarding House',
        apartment:      'Apartment',
        bedspace:       'Bedspace',
    };
    return labels[type] || type;
}

// Escape HTML to prevent XSS
function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// Render star rating HTML
function renderStarsHTML(rating) {
    let html = '<div class="flex items-center gap-0.5">';
    for (let i = 1; i <= 5; i++) {
        if (i <= rating) {
            html += '<i class="fa-solid fa-star text-amber-400 text-xs"></i>';
        } else if (i - 0.5 <= rating) {
            html += '<i class="fa-solid fa-star-half-stroke text-amber-400 text-xs"></i>';
        } else {
            html += '<i class="fa-regular fa-star text-gray-300 text-xs"></i>';
        }
    }
    html += '</div>';
    return html;
}

// Custom map marker for Leaflet
function getMarkerIcon(type, isFeatured) {
    const color = getTypeColor(type);
    const size = isFeatured ? 24 : 18;
    return L.divIcon({
        className: '',
        html: `<div style="width:${size}px;height:${size}px;background:${color};border:3px solid #fff;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,0.3);"></div>`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
    });
}

// Build info window HTML for a listing
function buildInfoWindowContent(listing) {
    const slots = listing.available_slots;
    const slotsHtml = slots <= 2 && slots > 0
        ? `<span style="color:#ef4444;font-weight:700;font-size:11px;">🔥 Only ${slots} slot${slots > 1 ? 's' : ''} left!</span>`
        : `<span style="color:#6b7280;font-size:11px;">${slots} slot${slots !== 1 ? 's' : ''} available</span>`;

    return `
        <div style="width:270px;font-family:system-ui,-apple-system,sans-serif;border-radius:12px;overflow:hidden;">
            <img src="${escapeHtml(listing.primary_image)}"
                 style="width:100%;height:145px;object-fit:cover;display:block;"
                 onerror="this.src='https://placehold.co/270x145/e5e7eb/9ca3af?text=No+Image'">
            <div style="padding:12px 14px 14px;">
                <div style="display:inline-block;background:${getTypeColor(listing.type)}22;color:${getTypeColor(listing.type)};font-weight:700;font-size:10px;border-radius:99px;padding:2px 10px;margin-bottom:6px;text-transform:uppercase;letter-spacing:.5px;">
                    ${getTypeLabel(listing.type)}
                </div>
                <h4 style="font-size:14px;font-weight:700;color:#111827;margin:0 0 4px;line-height:1.3;">
                    ${escapeHtml(listing.title)}
                </h4>
                <p style="font-size:12px;color:#6b7280;margin:0 0 8px;display:flex;align-items:center;gap:4px;">
                    <span style="color:#3b82f6;">📍</span>
                    ${escapeHtml(listing.barangay)}
                    ${listing.landlord_verified ? '<span style="color:#1a56db;font-size:11px;">✓ Verified</span>' : ''}
                </p>
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
                    <div style="font-size:17px;font-weight:800;color:#1a56db;">${escapeHtml(listing.price_display)}</div>
                    <div style="font-size:11px;color:#6b7280;">👁 ${listing.views.toLocaleString()}</div>
                </div>
                <div style="margin-bottom:10px;">${slotsHtml}</div>
                <div style="display:flex;gap:6px;">
                    <a href="${escapeHtml(listing.url)}"
                       style="flex:1;background:#1a56db;color:white;text-align:center;padding:8px;border-radius:8px;font-size:13px;font-weight:600;text-decoration:none;display:block;">
                        View Details →
                    </a>
                    ${listing.lat && listing.lng
                        ? `<a href="https://www.google.com/maps/dir/?api=1&destination=${listing.lat},${listing.lng}" target="_blank"
                               style="background:#25d366;color:white;padding:8px 10px;border-radius:8px;font-size:13px;text-decoration:none;display:flex;align-items:center;justify-content:center;" title="Get Directions">
                               <i class="fa-solid fa-diamond-turn-right"></i>
                           </a>`
                        : ''}
                    ${listing.landlord_phone
                        ? `<a href="https://wa.me/63${listing.landlord_phone.replace(/^0/,'')}" target="_blank"
                               style="background:#25d366;color:white;padding:8px 10px;border-radius:8px;font-size:13px;text-decoration:none;display:flex;align-items:center;">
                               <i class="fa-brands fa-whatsapp"></i>
                           </a>`
                        : ''}
                </div>
            </div>
        </div>`;
}

// Copy text to clipboard with fallback
function copyToClipboard(text, callback) {
    if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(callback).catch(() => {
            fallbackCopy(text, callback);
        });
    } else {
        fallbackCopy(text, callback);
    }
}

function fallbackCopy(text, callback) {
    const el = document.createElement('textarea');
    el.value = text;
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
    if (callback) callback();
}

// Show toast notification
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    const colors = {
        success: 'bg-green-600',
        error:   'bg-red-600',
        info:    'bg-blue-600',
    };
    toast.className = `fixed bottom-4 right-4 z-50 ${colors[type] || colors.info} text-white text-sm font-semibold rounded-xl px-4 py-3 shadow-lg flex items-center gap-2 transition-all`;
    toast.innerHTML = `<i class="fa-solid ${type === 'success' ? 'fa-circle-check' : type === 'error' ? 'fa-circle-xmark' : 'fa-circle-info'}"></i> ${message}`;
    document.body.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(8px)';
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}

// Smooth scroll to element
function scrollToElement(selector) {
    const el = document.querySelector(selector);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Auto-hide flash messages
document.addEventListener('DOMContentLoaded', function () {
    const flash = document.querySelectorAll('.flash-message');
    flash.forEach(el => {
        setTimeout(() => {
            el.style.transition = 'opacity 0.5s';
            el.style.opacity = '0';
            setTimeout(() => el.remove(), 500);
        }, 4000);
    });
});
