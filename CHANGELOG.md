# Changelog

## 1.1.0
- Replaced Tailwind CDN with a built, minified stylesheet.
- Form: inline validation, sending state, double-submit guard, specific error messages, autocomplete/inputmode, honeypot, consent + privacy link.
- Backend: rate limiting, same-origin check, body cap, phone normalisation, secrets via `config.local.php`; removed unused `backend/config.php` and `backend/db.php`.
- SEO: Open Graph/Twitter tags, canonical URLs, LocalBusiness JSON-LD, real sitemap/robots, favicon set.
- Dark mode (system + manual), print styles, stronger focus rings.
- PWA manifest + service worker, offline, 404 and privacy pages.
- Optimised images (WebP/responsive), `.htaccess` security headers/CSP/caching.
- Fixed missing `footerTagline` translation; removed placeholder captions.
- Added Node tests.
