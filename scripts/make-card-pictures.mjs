/**
 * Small copies of the three restaurants' shopfront pictures for the cards on Explore (the originals are 1376 px wide, about 120 KB each, made for the full-screen door).
 * Writes <dir>/facade-card.webp next to each facade. Usage: node scripts/make-card-pictures.mjs
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

for (const d of ["paris-panini", "smash-guys", "pizza-bakery"]) {
  const src = path.resolve("public/kitchen", d, "facade.webp"), out = path.resolve("public/kitchen", d, "facade-card.webp");
  const buf = await sharp(src).resize({ width: 720 }).webp({ quality: 74 }).toBuffer();
  fs.writeFileSync(out, buf);
  console.log(`${d}: ${(fs.statSync(src).size / 1024).toFixed(0)} KB -> ${(buf.length / 1024).toFixed(0)} KB`);
}
