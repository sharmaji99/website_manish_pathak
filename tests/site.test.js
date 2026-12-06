const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");

// Load js/main.js in a sandbox with browser stubs.
const sandbox = {
  document: { addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; }, documentElement: {} },
  localStorage: { getItem: () => null, setItem() {} },
  window: { matchMedia: () => ({ matches: false, addEventListener() {} }) },
  navigator: {},
  location: { protocol: "http:" },
};
vm.createContext(sandbox);
vm.runInContext(read("js/main.js") + "\nthis.__t = translations; this.__n = normalizePhone; this.__v = isValidPhone;", sandbox);
const { __t: translations, __n: normalizePhone, __v: isValidPhone } = sandbox;

test("Hindi and English dictionaries have identical keys", () => {
  const hi = Object.keys(translations.hi).sort();
  const en = Object.keys(translations.en).sort();
  assert.deepStrictEqual(hi, en);
});

test("every data-i18n key used in HTML exists in both languages", () => {
  for (const file of ["index.html", "navratri.html"]) {
    const keys = [...read(file).matchAll(/data-i18n(?:-placeholder)?="([^"]+)"/g)].map((m) => m[1]);
    for (const key of keys) {
      assert.ok(translations.hi[key], `${file}: missing hi.${key}`);
      assert.ok(translations.en[key], `${file}: missing en.${key}`);
    }
  }
});

test("phone normalisation accepts common Indian formats", () => {
  for (const input of ["9926757320", "+91 99267 57320", "099267-57320", "919926757320"]) {
    assert.strictEqual(normalizePhone(input), "9926757320", input);
    assert.ok(isValidPhone(normalizePhone(input)));
  }
  assert.ok(!isValidPhone(normalizePhone("1234567890")));
  assert.ok(!isValidPhone(normalizePhone("99267")));
});

test("pages no longer depend on the Tailwind CDN and share one stylesheet", () => {
  for (const file of ["index.html", "navratri.html"]) {
    const html = read(file);
    assert.ok(!html.includes("cdn.tailwindcss.com"), file);
    assert.ok(html.includes("css/tailwind.css"), file);
    assert.ok(html.includes('rel="canonical"'), file);
  }
});

test("form has honeypot, autocomplete and privacy link", () => {
  const html = read("index.html");
  for (const needle of ['id="website"', 'autocomplete="name"', 'autocomplete="tel-national"', 'privacy.html']) {
    assert.ok(html.includes(needle), needle);
  }
});

test("local files referenced from HTML exist (except known pending media)", () => {
  const pending = new Set([
    "images/hero-sanctum-poster.jpg", "images/hero-sanctum-loop.mp4", "images/event-navratri-lamps.jpg",
    "images/event-rudrabhishek-ujjain.jpg", "images/event-online-satsang.jpg", "images/navratri-durga-altar.jpg",
  ]);
  for (const file of ["index.html", "navratri.html", "privacy.html", "404.html", "offline.html"]) {
    for (const m of read(file).matchAll(/(?:src|href|poster)="(?!https?:|tel:|#|mailto:)([^"#?]+)"/g)) {
      const ref = m[1].replace(/^\//, "");
      if (pending.has(ref) || ref === "") continue;
      assert.ok(fs.existsSync(path.join(root, ref)), `${file} -> ${ref}`);
    }
  }
});

test("no emoji or pictographs in shipped pages and scripts", () => {
  const re = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}]/u;
  for (const f of ["index.html", "navratri.html", "privacy.html", "js/main.js", "css/theme.css"]) assert.ok(!re.test(read(f)), f);
});

test("server-rendered Hindi content is present for SEO", () => {
  const html = read("index.html");
  assert.ok(html.includes(translations.hi.heroTitle));
  assert.ok(html.includes('"@type": "FAQPage"'));
  assert.ok(html.includes('"LocalBusiness"'));
});
