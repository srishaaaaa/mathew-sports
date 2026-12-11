// Neutral "POS Billing System" app icons (teal tile with barcode bars) for the sign-in / admin install.
//   node scripts/make-neutral-icons.mjs
import sharp from "sharp";

const svg = (size, pad, rx) => {
  const u = size / 64;
  const inner = size - pad * 2;
  const k = inner / 64;
  const bars = [16, 22, 30, 36, 44, 48].map((x) => `<line x1="${pad + x * k}" y1="${pad + 20 * k}" x2="${pad + x * k}" y2="${pad + 44 * k}" stroke="#04201C" stroke-width="${3 * k}" stroke-linecap="round"/>`).join("");
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" rx="${rx * u}" fill="#0D9488"/>${bars}</svg>`);
};

await sharp(svg(192, 0, 16)).png().toFile("public/neutral/icon-192.png");
await sharp(svg(512, 0, 16)).png().toFile("public/neutral/icon-512.png");
await sharp(svg(180, 0, 0)).png().toFile("public/neutral/apple-icon.png");
// Maskable: full-bleed, artwork kept inside the central safe zone.
await sharp(svg(512, 96, 0)).png().toFile("public/neutral/icon-maskable-512.png");
console.log("neutral icons written");
