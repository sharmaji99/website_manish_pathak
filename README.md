# Pandit Manish Pathak website

Bilingual (Hindi/English) static site with a PHP + MySQL consultation form, built for shared hosting (MilesWeb).

## Structure
| Path | Purpose |
|---|---|
| `index.html`, `navratri.html`, `privacy.html`, `404.html`, `offline.html` | Pages |
| `js/main.js` | i18n, menu, theme toggle, form validation/submission, image fallbacks |
| `js/theme-init.js` | Applies saved theme/language before first paint |
| `css/theme.css` | Design tokens, components, dark mode, print styles |
| `css/tailwind.css` | **Generated** by `npm run build:css` (committed so no build is needed on the server) |
| `sw.js`, `manifest.webmanifest` | PWA: installable, offline fallback |
| `backend/contact-submit.php` → `backend/submit-consultation.php` | Form endpoint |
| `config/db.php` | DB settings; real values go in `config/config.local.php` (git-ignored) |
| `sql/` | `contact_submissions.sql` (table) and `002_add_ip_hash.sql` (rate limiting) |
| `.htaccess` | HTTPS redirect, security headers + CSP, caching, blocks private folders |

## Develop
```
npm install
npm run build:css      # after changing HTML classes
npm run build:images   # regenerate optimised images from the big originals
npm test               # translation parity, link and form checks
```
Serve the folder with any static server (the PHP endpoint needs PHP 8.1+).

## Deploy (MilesWeb / cPanel)
1. Upload everything except `node_modules/`, `tests/`, `scripts/`, `src/`.
2. In phpMyAdmin run `sql/contact_submissions.sql`, then `sql/002_add_ip_hash.sql`.
3. Copy `config/config.local.php.example` to `config/config.local.php` and fill in credentials and a random `IP_HASH_SALT`.
4. Add the missing media (see below). **Rollback:** re-upload the previous release; the DB change is additive.

## Media still needed
`images/hero-sanctum-poster.jpg`, `images/hero-sanctum-loop.mp4`, `images/event-navratri-lamps.jpg`, `images/event-rudrabhishek-ujjain.jpg`, `images/event-online-satsang.jpg`, `images/navratri-durga-altar.jpg`. Until added, the pages show neutral placeholders. Use WebP/JPG under ~200 KB each and a hero video under ~3 MB.

## Security notes
- Prepared statements, same-origin check, honeypot, per-IP rate limit (hashed IPs), body-size cap.
- CSP is strict (`script-src 'self'`): do not add inline scripts or third-party scripts without updating `.htaccess`.
- Credentials never live in git.

See `CHANGELOG.md`.
