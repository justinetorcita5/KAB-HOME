# KAB-Home — Boarding House & Apartment Finder
## Kabankalan City, Negros Occidental, Philippines

---

## 🚀 Quick Setup (XAMPP)

### 1. Copy project to htdocs
```
cp -r kab-home/ C:/xampp/htdocs/
```
or on macOS/Linux:
```
cp -r kab-home/ /Applications/XAMPP/htdocs/
```

### 2. Import the database
1. Start XAMPP (Apache + MySQL)
2. Open **phpMyAdmin**: http://localhost/phpmyadmin
3. Click **New** → create database named `kabhome`
4. Click **Import** → select `database/kabhome.sql`
5. Click **Go**

### 3. Configure database connection (if needed)
Edit `includes/db.php`:
```php
define('DB_HOST', 'localhost');
define('DB_NAME', 'kabhome');
define('DB_USER', 'root');
define('DB_PASS', '');       // Add your MySQL password if set
```

### 4. Add your Google Maps API Key
Replace `YOUR_GOOGLE_MAPS_API_KEY` in these files:
- `map.php`
- `listing-detail.php`
- `dashboard/add-listing.php`
- `dashboard/edit-listing.php`

Get a free API key: https://console.cloud.google.com/
Enable: **Maps JavaScript API**

### 5. Visit the site
```
http://localhost/kab-home/
```

---

## 🔑 Demo Accounts

| Role     | Email                  | Password   |
|----------|------------------------|------------|
| Admin    | admin@kabhome.com      | password   |
| Landlord | maria@example.com      | password   |
| Landlord | jose@example.com       | password   |
| Landlord | ana@example.com        | password   |
| Tenant   | carlos@example.com     | password   |
| Tenant   | lena@example.com       | password   |

> **Note:** The SQL seed data uses bcrypt hashes. The password for ALL accounts is `password`.
> After importing, you can use the login page directly.

---

## 📁 Project Structure

```
kab-home/
├── index.php              # Landing page
├── map.php                # Interactive map finder ⭐
├── listings.php           # Browse all listings
├── listing-detail.php     # Single listing page
├── login.php              # User login
├── register.php           # User registration
├── logout.php             # Session logout
├── dashboard/
│   ├── index.php          # Landlord dashboard
│   ├── add-listing.php    # Add listing (multi-step)
│   ├── edit-listing.php   # Edit listing
│   ├── manage-listings.php
│   └── inquiries.php
├── admin/
│   ├── index.php          # Admin overview
│   ├── listings.php       # Approve/reject listings
│   ├── users.php          # Manage users
│   └── reports.php        # Analytics
├── api/
│   ├── get-listings.php   # AJAX JSON endpoint
│   ├── submit-inquiry.php # Inquiry form handler
│   └── toggle-favorite.php
├── includes/
│   ├── db.php             # PDO connection
│   ├── auth.php           # Session auth
│   ├── functions.php      # Helper functions
│   ├── header.php
│   └── footer.php
├── assets/
│   ├── css/custom.css
│   ├── js/map.js
└── mobile/                # React Native (Expo) Mobile Application 📱

---

## 📱 Mobile Application Setup (Expo)

The project now includes a real-world mobile application developed with **React Native and Expo**.

### 1. Prerequisites
- Node.js installed
- Expo Go app on your phone (for testing) or an Android Emulator

### 2. Setup Mobile App
```bash
cd mobile
npm install
```

### 3. Configure API
Open `mobile/src/api/client.js` and update the `BASE_URL` to your computer's local IP address:
```javascript
const BASE_URL = 'http://192.168.x.x/kab-home-109-project-final';
```
*Note: Android Emulator uses `http://10.0.2.2/` to refer to the host machine.*

### 4. Run the app
```bash
npm start
```
Scan the QR code with your Expo Go app or press `a` for Android Emulator.

### 5. Build for Production (APK)
To generate an APK for testing:
1. Create an Expo account if you don't have one.
2. Install EAS CLI: `npm install -g eas-cli`
3. Log in: `eas login`
4. Configure build: `eas build:configure`
5. Build APK: `eas build -p android --profile preview`

---
│   └/uploads/            # Landlord image uploads
├── database/
│   └── kabhome.sql
└── .htaccess
```

---

## ✨ Features

- 🗺️ **Interactive Google Map** — real-time AJAX listing fetch, custom markers, info windows, "Search this area"
- 🏠 **4 property types** — Boarding House, Apartment, Studio, Bedspace
- 🔍 **Advanced filters** — barangay, price range, type, amenities, gender preference
- 💬 **Inquiry system** — rate-limited, AJAX form, landlord dashboard
- ❤️ **Favorites** — save/unsave listings (login required)
- 📊 **Landlord dashboard** — multi-step listing form with map location picker
- 🛡️ **Admin panel** — approve/reject listings, manage users, analytics
- 🔒 **Security** — PDO prepared statements, CSRF tokens, bcrypt passwords, file upload validation
- 📱 **Mobile responsive** — Tailwind CSS, collapsing sidebar
- 💰 **High-converting features** — urgency badges, verified landlords, WhatsApp direct contact, view counters

---

## 🛠️ Tech Stack

- **Backend:** PHP 8.x (pure PHP, no framework)
- **Database:** MySQL via XAMPP
- **Frontend:** Tailwind CSS CDN v3, Font Awesome 6
- **Maps:** Google Maps JavaScript API
- **Auth:** PHP sessions + bcrypt

---

## 📞 Support

For issues, check:
1. PHP error logs: `C:/xampp/php/logs/php_error_log`
2. Apache logs: `C:/xampp/apache/logs/error.log`
3. Ensure MySQL is running and `kabhome` database exists
