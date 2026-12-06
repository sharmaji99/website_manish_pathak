// Generates web-sized images from the large originals. Run: npm run build:images
const sharp = require("sharp");
const path = require("path");
const dir = path.join(__dirname, "..", "images");

(async () => {
  const logo = path.join(dir, "logo-pandit-manish-pathak.png");
  for (const size of [48, 96, 192, 512]) {
    await sharp(logo)
      .resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png({ compressionLevel: 9 })
      .toFile(path.join(dir, `logo-${size}.png`));
  }
  const portrait = path.join(dir, "about-guru-portrait.png");
  for (const w of [480, 800]) {
    await sharp(portrait).resize(w).webp({ quality: 78 }).toFile(path.join(dir, `about-guru-portrait-${w}.webp`));
  }
  await sharp(portrait).resize(1200, 630, { fit: "cover" }).jpeg({ quality: 80 }).toFile(path.join(dir, "og-share.jpg"));
  console.log("done");
})();
