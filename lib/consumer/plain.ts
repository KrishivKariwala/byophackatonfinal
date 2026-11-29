import { kitchenEnabled } from "../kitchen-themes";
import { demoId } from "../demo-id";

/**
 * The two ordinary restaurants of the test version (Crumb & Co. Bakery and Masala Lane Kitchen, see showcase.ts) have no 3D kitchen, so they get what an ordinary
 * restaurant has: a simple logo and a picture of every dish on their menu. The pictures were made with Google Gemini (simple flat logos, plain food photographs),
 * are kept in public/restaurants/<folder>/ and are matched to a dish by its name. A dish the restaurant lists later under another name just gets the coloured tile
 * it had before. Test deployments only, like the rest of the five-restaurant showcase.
 */
const BASE = "/restaurants/";
const PLAIN: Record<string, { dir: string; dishes: [RegExp, string][] }> = {
  v_1: { // Crumb & Co. Bakery
    dir: "crumb-co",
    dishes: [[/bread box/, "bread-box"], [/croissant/, "croissants"], [/garlic/, "garlic-loaf"], [/cinnamon/, "cinnamon-rolls"], [/\bbuns?\b/, "bun-box"], [/brownie/, "walnut-brownies"]],
  },
  v_2: { // Masala Lane Kitchen
    dir: "masala-lane",
    dishes: [[/biryani/, "chicken-biryani"], [/paneer/, "paneer-masala"], [/thali/, "veg-thali"]],
  },
};

/** the restaurant's logo, if it is one of the two ordinary showcase restaurants */
const entryOf = (vendorId: string) => Object.entries(PLAIN).find(([id]) => demoId(id) === vendorId)?.[1];

export function plainLogo(vendorId: string): string | undefined {
  const p = entryOf(vendorId);
  return p && kitchenEnabled() ? `${BASE}${p.dir}/logo.webp` : undefined;
}

/** the picture of a dish of one of those restaurants, found by the dish's name */
export function plainPhoto(vendorId: string, title: string): string | undefined {
  const p = entryOf(vendorId);
  if (!p || !kitchenEnabled()) return undefined;
  const lower = title.toLowerCase();
  const hit = p.dishes.find(([re]) => re.test(lower));
  return hit ? `${BASE}${p.dir}/${hit[1]}.webp` : undefined;
}
