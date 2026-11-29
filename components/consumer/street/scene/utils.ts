import * as THREE from "three";

/** a small deterministic random source, so the street is the same every time and on every device */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** a box whose texture is laid out in metres (so brick and plaster keep their size however big the wall is) */
export function metricBox(w: number, h: number, d: number, tile: number): THREE.BoxGeometry {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv, pos = g.attributes.position, nor = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) {
    const nx = Math.abs(nor.getX(i)), ny = Math.abs(nor.getY(i)), x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    if (nx > 0.5) uv.setXY(i, z / tile, y / tile); else if (ny > 0.5) uv.setXY(i, x / tile, z / tile); else uv.setXY(i, x / tile, y / tile);
  }
  return g;
}

const canvas = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement, srgb = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

const SIGNS: { text: string; bg: string; fg: string }[] = [
  { text: "GROCERY", bg: "#1f5a3a", fg: "#fff4cf" }, { text: "PHARMACY", bg: "#f2f2ee", fg: "#12683f" }, { text: "TAILOR", bg: "#7a1d2b", fg: "#ffe6a6" },
  { text: "STATIONERY", bg: "#1d3e72", fg: "#ffffff" }, { text: "MOBILES", bg: "#101418", fg: "#ffd24a" }, { text: "SALON", bg: "#5b2a6e", fg: "#ffffff" },
  { text: "TEA & SNACKS", bg: "#b8541c", fg: "#fff7e0" }, { text: "HARDWARE", bg: "#2c2f33", fg: "#f2c230" }, { text: "FRUITS", bg: "#2f7d32", fg: "#fff8e1" },
];
/** a painted shop board with plain lettering (generic trades, never a real business) */
export function signTexture(i: number): THREE.CanvasTexture {
  const s = SIGNS[i % SIGNS.length], c = canvas(512, 128), g = c.getContext("2d")!;
  g.fillStyle = s.bg; g.fillRect(0, 0, 512, 128);
  g.strokeStyle = s.fg; g.globalAlpha = 0.55; g.lineWidth = 4; g.strokeRect(8, 8, 496, 112); g.globalAlpha = 1;
  g.fillStyle = s.fg; g.font = "800 66px system-ui, 'Helvetica Neue', Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s.text, 256, 68, 460);
  // a little wear: faint streaks
  g.globalAlpha = 0.08; g.fillStyle = "#000"; for (let k = 0; k < 14; k++) g.fillRect((k * 83) % 512, 0, 3 + (k % 4), 128); g.globalAlpha = 1;
  return tex(c);
}

/** the hoarding on a plot that has no restaurant yet */
export function soonTexture(text: string): THREE.CanvasTexture {
  const c = canvas(512, 128), g = c.getContext("2d")!;
  g.fillStyle = "#2a2b30"; g.fillRect(0, 0, 512, 128);
  g.strokeStyle = "#f2e6c8"; g.globalAlpha = 0.5; g.lineWidth = 3; g.setLineDash([14, 10]); g.strokeRect(10, 10, 492, 108); g.setLineDash([]); g.globalAlpha = 1;
  g.fillStyle = "#f2e6c8"; g.font = "800 58px system-ui, 'Noto Sans Kannada', 'Noto Sans Devanagari', 'Helvetica Neue', Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text.toUpperCase(), 256, 66, 450);
  return tex(c);
}

/** striped shop awning */
export function awningTexture(a: string, b: string): THREE.CanvasTexture {
  const c = canvas(256, 64), g = c.getContext("2d")!;
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * 32, 0, 32, 64); }
  const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,.35)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 64);
  return tex(c);
}

/** the lit inside of a small shop seen through its open front: shelves, a counter, warm light */
export function shopInteriorTexture(seed: number): THREE.CanvasTexture {
  const r = rng(seed), c = canvas(256, 192), g = c.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, 0, 192); gr.addColorStop(0, "#ffe3a8"); gr.addColorStop(0.6, "#e9a95a"); gr.addColorStop(1, "#7c4b22"); g.fillStyle = gr; g.fillRect(0, 0, 256, 192);
  for (let row = 0; row < 4; row++) {
    const y = 28 + row * 34; g.fillStyle = "rgba(60,30,10,.75)"; g.fillRect(14, y + 24, 228, 5);
    for (let x = 18; x < 236; x += 12 + r() * 10) { const h = 10 + r() * 20, hue = Math.floor(r() * 360); g.fillStyle = `hsl(${hue} 55% ${35 + r() * 25}%)`; g.fillRect(x, y + 24 - h, 8 + r() * 7, h); }
  }
  g.fillStyle = "rgba(40,22,8,.85)"; g.fillRect(0, 150, 256, 42);
  return tex(c);
}

/** vertical bars with gaps, for balcony railings (used as a cut-out) */
export function railTexture(): THREE.CanvasTexture {
  const c = canvas(128, 32), g = c.getContext("2d")!; g.clearRect(0, 0, 128, 32);
  g.fillStyle = "#fff"; g.fillRect(0, 0, 128, 3); g.fillRect(0, 29, 128, 3); for (let x = 4; x < 128; x += 11) g.fillRect(x, 0, 3, 32);
  return tex(c, false);
}

/** soft round blobs, for puddles (white = water) */
export function puddleMask(seed = 7): THREE.CanvasTexture {
  const r = rng(seed), c = canvas(512, 512), g = c.getContext("2d")!; g.fillStyle = "#000"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 22; i++) {
    const x = r() * 512, y = r() * 512, rx = 14 + r() * 38, ry = 8 + r() * 18, a = r() * Math.PI;
    for (const [ox, oy] of [[0, 0], [-512, 0], [512, 0], [0, -512], [0, 512]]) {
      g.save(); g.translate(x + ox, y + oy); g.rotate(a); const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx);
      gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.55, "rgba(255,255,255,.9)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.scale(1, ry / rx); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, Math.PI * 2); g.fill(); g.restore();
    }
  }
  return tex(c, false);
}

/** a soft glow disc (for lamp halos and the light that spills onto the pavement) */
export function glowTexture(): THREE.CanvasTexture {
  const c = canvas(128, 128), g = c.getContext("2d")!, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,.55)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return tex(c, false);
}

/** streaks of dirt running down a wall, and darker near the ground (multiplied over the plaster) */
export function grimeTexture(seed: number): THREE.CanvasTexture {
  const r = rng(seed), c = canvas(256, 512), g = c.getContext("2d")!; g.fillStyle = "#fff"; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 40; i++) { const x = r() * 256, w = 2 + r() * 14, h = 60 + r() * 380, y = r() * 80; const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, `rgba(60,48,36,${0.1 + r() * 0.22})`); gr.addColorStop(1, "rgba(60,48,36,0)"); g.fillStyle = gr; g.fillRect(x, y, w, h); }
  const base = g.createLinearGradient(0, 512, 0, 380); base.addColorStop(0, "rgba(40,32,24,.55)"); base.addColorStop(1, "rgba(40,32,24,0)"); g.fillStyle = base; g.fillRect(0, 380, 256, 132);
  return tex(c);
}

/** the warm inside of a restaurant seen through its doorway: cream wall, a painted lower half in the restaurant's colour, hanging lamps, framed pictures and a counter */
export function interiorTexture(wainscot: string, counter: string): THREE.CanvasTexture {
  const c = canvas(512, 256), g = c.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#fff0c8"); gr.addColorStop(1, "#f0c585"); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
  g.fillStyle = wainscot; g.globalAlpha = 0.9; g.fillRect(0, 150, 512, 106); g.globalAlpha = 1;
  g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(0, 148, 512, 3);
  for (const [x, y, w, h] of [[60, 50, 54, 40], [150, 42, 34, 50], [330, 46, 60, 40], [430, 52, 40, 36]]) { g.fillStyle = "#5a3a1c"; g.fillRect(x - 3, y - 3, w + 6, h + 6); g.fillStyle = "#ffe9b8"; g.fillRect(x, y, w, h); g.fillStyle = "rgba(120,70,30,.35)"; g.fillRect(x + 6, y + 8, w - 12, h - 16); }
  for (const x of [96, 256, 416]) {
    g.strokeStyle = "rgba(40,30,20,.7)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 70); g.stroke();
    const lg = g.createRadialGradient(x, 82, 2, x, 82, 56); lg.addColorStop(0, "rgba(255,255,235,1)"); lg.addColorStop(0.3, "rgba(255,226,150,.85)"); lg.addColorStop(1, "rgba(255,200,110,0)"); g.fillStyle = lg; g.fillRect(x - 60, 20, 120, 120);
    g.fillStyle = "#fff8dd"; g.beginPath(); g.arc(x, 78, 11, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = counter; g.fillRect(0, 196, 512, 60); g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(0, 196, 512, 4);
  for (const x of [70, 170, 330, 430]) { g.fillStyle = "rgba(20,12,6,.8)"; g.fillRect(x, 168, 26, 28); g.fillRect(x + 11, 196, 4, 40); }
  return tex(c);
}
