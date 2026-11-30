import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import config from "../tailwind.config";

/**
 * WCAG 2.1 AA colour contrast, worked out from the real palette (tailwind.config.ts) with the WCAG formula, not by eye:
 *   normal text 4.5:1, large text (18.66 px bold or 24 px) and icons/borders of controls 3:1.
 * 1) the brand pairs the design uses are listed with their ratios; 2) every class string in the source that puts a palette text colour on a palette background
 * is checked, so a new low-contrast pairing fails the build. (axe checks what is actually painted on every screen: scripts/a11y-audit.ts.)
 */
const COLORS: Record<string, string> = { ...((config.theme?.extend?.colors ?? {}) as Record<string, string>), white: "#FFFFFF" };
const lin = (c: number) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
const lum = (hex: string) => { const h = hex.replace("#", ""); const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b); };
export const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

describe("the brand colours meet WCAG AA", () => {
  it("knows the palette", () => { for (const k of ["tomato", "burgundy", "peach", "cream", "ink", "muted"]) expect(COLORS[k]).toMatch(/^#[0-9A-F]{6}$/i); });

  // [text, background, minimum]: the pairs the screens are built from
  const PAIRS: [string, string, number][] = [
    ["tomato", "white", 4.5], ["tomato", "canvas", 4.5], ["tomato", "cream", 4.5], ["tomato", "logobg", 4.5], ["tomato", "sand", 4.5],
    ["white", "tomato", 4.5], ["cream", "tomato", 4.5], ["peach", "tomato", 3],                 // (peach on tomato is for large display text only)
    ["burgundy", "white", 4.5], ["burgundy", "canvas", 4.5], ["burgundy", "cream", 4.5], ["burgundy", "peach", 4.5], ["burgundy", "logobg", 4.5], ["burgundy", "sand", 4.5],
    ["peach", "burgundy", 4.5], ["cream", "burgundy", 4.5], ["white", "burgundy", 4.5],
    ["ink", "white", 4.5], ["ink", "cream", 4.5], ["ink", "peach", 4.5], ["ink", "canvas", 4.5], ["ink", "sand", 4.5],
    ["muted", "white", 4.5], ["muted", "canvas", 4.5], ["muted", "cream", 4.5], ["muted", "peach", 4.5], ["muted", "logobg", 4.5], ["muted", "sand", 4.5],
    ["veg", "white", 4.5], ["veg", "cream", 4.5], ["veg", "canvas", 4.5], ["nonveg", "white", 4.5], ["nonveg", "cream", 4.5],
    ["tomato", "peach", 3],                                                                       // (tomato on peach: large text only)
  ];
  for (const [fg, bg, min] of PAIRS) it(`${fg} on ${bg} is at least ${min}:1`, () => { expect(ratio(COLORS[fg], COLORS[bg])).toBeGreaterThanOrEqual(min); });

  it("the palette values themselves have not moved (a change here must re-run this file)", () => {
    expect(ratio(COLORS.tomato, COLORS.white)).toBeCloseTo(5.93, 1); expect(ratio(COLORS.burgundy, COLORS.peach)).toBeCloseTo(8.36, 1);
  });
});

describe("no class string in the source pairs two palette colours below AA", () => {
  const files: string[] = [];
  const walk = (d: string) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) { if (!["node_modules", ".next"].includes(f.name)) walk(p); } else if (/\.tsx$/.test(f.name)) files.push(p); } };
  walk("app"); walk("components");
  const LARGE = /\btext-(2xl|3xl|4xl|5xl|6xl|7xl|8xl|9xl)\b|\bdisplay\b|\beditorial\b|\bpage-title\b/;
  const found: { file: string; classes: string; ratio: number; need: number }[] = [];
  // every quoted piece of source is a candidate class list; a template literal is cut at each ${...} so the two branches of a conditional are never mixed up
  const lit = /"([^"\n]*)"|'([^'\n]*)'|`([^`]*)`/g;
  const chunksOf = (src: string): string[] => {
    const out: string[] = [];
    for (const m of src.matchAll(lit)) { const t = m[1] ?? m[2] ?? m[3] ?? ""; for (const piece of t.split(/\$\{[^}]*\}/)) if (/\bbg-/.test(piece) && /\btext-/.test(piece)) out.push(piece); }
    return out;
  };
  let scanned = 0;
  for (const f of files) {
    for (const cls of chunksOf(fs.readFileSync(f, "utf8"))) {
      const bgs = [...cls.matchAll(/(?<![:\w-])bg-(\w+)(?![\w/-])(?!\/)/g)].map((x) => x[1]).filter((k) => COLORS[k]);
      const fgs = [...cls.matchAll(/(?<![:\w-])text-(\w+)(?![\w/-])(?!\/)/g)].map((x) => x[1]).filter((k) => COLORS[k]);
      if (bgs.length && fgs.length) scanned++;
      for (const bg of bgs) for (const fg of fgs) {
        const r = ratio(COLORS[fg], COLORS[bg]), need = LARGE.test(cls) ? 3 : 4.5;
        if (r < need) found.push({ file: f, classes: cls.slice(0, 110), ratio: +r.toFixed(2), need });
      }
    }
  }
  it("(sanity) the scan looks at a lot of class strings", () => { expect(scanned).toBeGreaterThan(40); });
  it("every palette text-on-background pairing is AA", () => { expect(found).toEqual([]); });
});
