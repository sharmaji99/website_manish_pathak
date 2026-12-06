// Bakes the default (Hindi) text into the HTML so search engines and no-JS visitors see real content.
// Idempotent. Run: npm run prerender
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const root = path.join(__dirname, "..");

const sandbox = {
  document: { addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; }, documentElement: {} },
  localStorage: { getItem: () => null, setItem() {} },
  window: { matchMedia: () => ({ matches: false, addEventListener() {} }) },
  navigator: {}, location: {},
};
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(root, "js/main.js"), "utf8") + "\nthis.__t = translations;", sandbox);
const hi = sandbox.__t.hi;
const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escAttr = (t) => esc(t).replace(/"/g, "&quot;");

for (const file of ["index.html", "navratri.html"]) {
  const p = path.join(root, file);
  let html = fs.readFileSync(p, "utf8").replace(/\r\n/g, "\n");
  html = html.replace(/(<([a-z0-9]+)\b[^>]*\bdata-i18n="([^"]+)"[^>]*>)([^<]*)(<\/\2>)/g, (m, open, tag, key, _old, close) =>
    hi[key] ? open + esc(hi[key]) + close : m);
  html = html.replace(/<([a-z]+)\b([^>]*)\bdata-i18n-placeholder="([^"]+)"([^>]*)>/g, (m, tag, a, key, b) => {
    if (!hi[key]) return m;
    const rest = (a + b).replace(/\splaceholder="[^"]*"/, "");
    return `<${tag}${rest} data-i18n-placeholder="${key}" placeholder="${escAttr(hi[key])}">`.replace(/\s{2,}/g, " ");
  });
  html = html.replace(/(<button id="langToggle"[^>]*>)([^<]*)(<\/button>)/, `$1${esc(hi.langLabel)}$3`);
  html = html.replace(/(<button id="toggleServices"[^>]*>)([^<]*)(<\/button>)/, `$1${esc(hi.showMore)}$3`);
  fs.writeFileSync(p, html);
  console.log("prerendered", file);
}
