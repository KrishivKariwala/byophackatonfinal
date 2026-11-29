/**
 * Shrinks the photographed textures of the Walking Street (public/street) so the 3D street opens quickly: the files came from Poly Haven as 1k JPEGs saved at near-maximum
 * quality (up to 1.2 MB each, 15 MB in all). Re-saved with mozjpeg at a quality nobody can tell apart on a wall or a road, they are about a quarter of the size.
 * Safe to run again (a file is only replaced when the new one is smaller). Usage: node scripts/optimise-street-assets.mjs
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve("public/street");
const files = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.jpe?g$/i.test(e.name)) files.push(p); } })(root);

let before = 0, after = 0;
for (const f of files.sort()) {
  const buf = fs.readFileSync(f), name = path.basename(f);
  const normal = /_nor/.test(name), rough = /_rough/.test(name), mask = /_arm_/.test(name);
  let img = sharp(buf);
  if (rough) img = img.greyscale();
  // normal maps keep their colour detail (4:4:4); everything is progressive mozjpeg
  const out = await img.jpeg({ quality: normal ? 84 : mask ? 82 : rough ? 76 : 78, mozjpeg: true, progressive: true, chromaSubsampling: normal || mask ? "4:4:4" : "4:2:0" }).toBuffer();
  before += buf.length;
  if (out.length < buf.length) { fs.writeFileSync(f, out); after += out.length; } else after += buf.length;
  console.log(`${(buf.length / 1024).toFixed(0).padStart(6)} KB -> ${((out.length < buf.length ? out.length : buf.length) / 1024).toFixed(0).padStart(5)} KB  ${path.relative(root, f)}`);
}
console.log(`\n${files.length} files: ${(before / 1048576).toFixed(1)} MB -> ${(after / 1048576).toFixed(1)} MB`);
