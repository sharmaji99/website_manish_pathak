// Builds ./dist containing only what the server needs. Run: npm run package
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const dist = path.join(root, "dist");
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist);

const files = ["index.html", "navratri.html", "privacy.html", "404.html", "offline.html", "sw.js", "manifest.webmanifest",
  "robots.txt", "sitemap.xml", ".htaccess", "css/tailwind.css", "css/theme.css", "js/main.js", "js/theme-init.js",
  "backend/contact-submit.php", "backend/submit-consultation.php", "config/db.php", "config/config.local.php.example",
  "config/.htaccess", "sql/contact_submissions.sql", "sql/002_add_ip_hash.sql", "sql/.htaccess"];
const imageSkip = /^(logo-pandit-manish-pathak\.png|about-guru-portrait\.png)$/; // large originals stay out of the upload
for (const f of fs.readdirSync(path.join(root, "images"))) if (!imageSkip.test(f)) files.push("images/" + f);

for (const f of files) {
  const src = path.join(root, f);
  if (!fs.existsSync(src)) { console.warn("skip (missing):", f); continue; }
  fs.mkdirSync(path.dirname(path.join(dist, f)), { recursive: true });
  fs.copyFileSync(src, path.join(dist, f));
}
console.log("dist ready:", files.length, "entries");
