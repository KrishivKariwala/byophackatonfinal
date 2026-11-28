/**
 * What a dish IS, worked out from what the restaurant typed (no change for vendors): "Margherita Pizza" is a pizza, Italian; "Filter Coffee Decoction" is a coffee.
 * Pure functions (no I/O) so they are unit-tested and could run in the browser too. Customer-side only.
 *
 * Searching "pizza" finds pizzas by their type, not only by the word in the title; "piza", "pizzas", "पिज़्ज़ा" and "ಪಿಜ್ಜಾ" find them too.
 */
export const CUISINES = ["north_indian", "south_indian", "italian", "chinese", "american", "bakery", "desserts", "snacks", "beverages", "healthy", "seafood"] as const;
export type Cuisine = (typeof CUISINES)[number];

export interface DishType { id: string; words: string[]; cuisines: Cuisine[] }
/** words: English first, then Hindi and Kannada names people really type or say */
export const DISH_TYPES: DishType[] = [
  { id: "pizza", words: ["pizza", "pizzas", "margherita", "pepperoni", "calzone", "पिज़्ज़ा", "पिज्जा", "ಪಿಜ್ಜಾ", "ಪಿಜ್ಜ"], cuisines: ["italian"] },
  { id: "pasta", words: ["pasta", "lasagna", "lasagne", "spaghetti", "penne", "ravioli", "पास्ता", "ಪಾಸ್ತಾ"], cuisines: ["italian"] },
  { id: "burger", words: ["burger", "burgers", "smash", "बर्गर", "ಬರ್ಗರ್"], cuisines: ["american"] },
  { id: "sandwich", words: ["sandwich", "sandwiches", "panini", "wrap", "wraps", "sub", "toastie", "सैंडविच", "ಸ್ಯಾಂಡ್‌ವಿಚ್", "ಸ್ಯಾಂಡ್ವಿಚ್"], cuisines: ["american"] },
  { id: "biryani", words: ["biryani", "biriyani", "briyani", "pulao", "pulav", "बिरयानी", "पुलाव", "ಬಿರಿಯಾನಿ", "ಪುಲಾವ್"], cuisines: ["north_indian"] },
  { id: "curry", words: ["curry", "masala", "gravy", "kurma", "korma", "dal", "dhal", "sambar", "कढ़ी", "करी", "दाल", "ಕರಿ", "ಸಾಂಬಾರ್", "ಬೇಳೆ"], cuisines: ["north_indian"] },
  { id: "paneer", words: ["paneer", "पनीर", "ಪನೀರ್"], cuisines: ["north_indian"] },
  { id: "thali", words: ["thali", "meal", "meals", "combo", "platter", "थाली", "ಥಾಲಿ", "ಊಟ"], cuisines: ["north_indian"] },
  { id: "roti", words: ["roti", "rotis", "naan", "chapati", "chapatti", "paratha", "kulcha", "रोटी", "नान", "पराठा", "ಚಪಾತಿ", "ರೊಟ್ಟಿ", "ಪರೋಟ"], cuisines: ["north_indian"] },
  { id: "dosa", words: ["dosa", "dosas", "dosai", "dose", "डोसा", "ದೋಸೆ", "ದೋಸೆ"], cuisines: ["south_indian"] },
  { id: "idli", words: ["idli", "idly", "idlis", "इडली", "ಇಡ್ಲಿ"], cuisines: ["south_indian"] },
  { id: "vada", words: ["vada", "vadai", "wada", "medu", "वड़ा", "वडा", "ವಡೆ"], cuisines: ["south_indian", "snacks"] },
  { id: "rice", words: ["rice", "bisibele", "bath", "pongal", "curd rice", "lemon rice", "चावल", "ಅನ್ನ", "ಬಿಸಿಬೇಳೆ"], cuisines: ["south_indian"] },
  { id: "chicken", words: ["chicken", "murgh", "kebab", "kabab", "tandoori", "tikka", "चिकन", "ಚಿಕನ್", "ಕೋಳಿ"], cuisines: ["north_indian"] },
  { id: "fish", words: ["fish", "prawn", "prawns", "seafood", "crab", "मछली", "ಮೀನು", "ಸೀಫುಡ್"], cuisines: ["seafood"] },
  { id: "egg", words: ["egg", "eggs", "omelette", "omelet", "anda", "अंडा", "ಮೊಟ್ಟೆ"], cuisines: [] },
  { id: "noodles", words: ["noodles", "noodle", "chowmein", "manchurian", "hakka", "schezwan", "fried rice", "momos", "momo", "नूडल्स", "मोमो", "ನೂಡಲ್ಸ್", "ಮೊಮೊ"], cuisines: ["chinese"] },
  { id: "snack", words: ["samosa", "samosas", "puff", "puffs", "chaat", "pakora", "pakoda", "bhaji", "fries", "nachos", "roll", "rolls", "समोसा", "चाट", "पकौड़ा", "ಸಮೋಸಾ", "ಚಾಟ್", "ಪಕೋಡ"], cuisines: ["snacks"] },
  { id: "salad", words: ["salad", "bowl", "sprouts", "healthy", "oats", "सलाद", "ಸಲಾಡ್"], cuisines: ["healthy"] },
  { id: "bread", words: ["bread", "loaf", "sourdough", "bun", "buns", "pav", "baguette", "focaccia", "ब्रेड", "पाव", "ಬ್ರೆಡ್", "ಬನ್"], cuisines: ["bakery"] },
  { id: "croissant", words: ["croissant", "croissants", "danish", "क्रोइसैन", "ಕ್ರೊಸೆಂಟ್"], cuisines: ["bakery"] },
  { id: "cake", words: ["cake", "cakes", "pastry", "pastries", "tart", "tarts", "cupcake", "muffin", "donut", "doughnut", "केक", "पेस्ट्री", "ಕೇಕ್", "ಪೇಸ್ಟ್ರಿ"], cuisines: ["desserts", "bakery"] },
  { id: "brownie", words: ["brownie", "brownies", "cookie", "cookies", "biscuit", "biscuits", "ब्राउनी", "कुकी", "ಬ್ರೌನಿ", "ಕುಕೀ"], cuisines: ["desserts", "bakery"] },
  { id: "sweet", words: ["sweet", "sweets", "mithai", "gulab", "jamun", "jalebi", "laddu", "ladoo", "halwa", "barfi", "burfi", "rasgulla", "peda", "mysore pak", "गुलाब जामुन", "जलेबी", "लड्डू", "मिठाई", "ಗುಲಾಬ್", "ಜಾಮೂನ್", "ಮಿಠಾಯಿ", "ಲಡ್ಡು", "ಹಲ್ವಾ"], cuisines: ["desserts"] },
  { id: "icecream", words: ["ice cream", "icecream", "kulfi", "gelato", "sundae", "आइसक्रीम", "कुल्फी", "ಐಸ್ ಕ್ರೀಮ್"], cuisines: ["desserts"] },
  { id: "coffee", words: ["coffee", "decoction", "latte", "cappuccino", "espresso", "कॉफ़ी", "कॉफी", "ಕಾಫಿ"], cuisines: ["beverages"] },
  { id: "tea", words: ["tea", "chai", "चाय", "ಚಹಾ", "ಟೀ"], cuisines: ["beverages"] },
];
const BY_ID = new Map(DISH_TYPES.map((d) => [d.id, d]));

/** strong signals first: a dish named "Filter Coffee Decoction" is a coffee even though "decoction" is also a word elsewhere */
const CATEGORY_CUISINE: Record<string, Cuisine[]> = { Bakery: ["bakery"], Desserts: ["desserts"], Snacks: ["snacks"], Meals: [] };

export const STOP_WORDS = new Set(["near", "me", "the", "a", "an", "and", "with", "for", "of", "in", "at", "my", "some", "good", "best", "nearby", "food", "please", "i", "want", "to", "eat"]);

/** lower case, no accents; Indic scripts are kept as they are (the same function is applied to what people type and to the word lists) */
export function normalize(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC").toLowerCase().replace(/\s+/g, " ").trim(); // accents on Latin letters are folded; Hindi and Kannada letters are kept
}
export function tokens(s: string): string[] {
  return normalize(s).split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);
}

/** edit distance, stopping early once it passes `max` (cheap enough to run over a whole feed) */
export function editDistance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      cur.push(v);
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}
/** how many typing mistakes a word of this length may have */
export const typoBudget = (len: number): number => (len >= 8 ? 2 : len >= 4 ? 1 : 0);

/** 3 exact word, 2.5 starts with, 2 contains, 1 within the typo budget, 0 no match */
export function wordScore(q: string, hay: string): number {
  if (q === hay) return 3;
  if (q.length >= 3 && hay.startsWith(q)) return 2.5;
  if (q.length >= 4 && (hay.includes(q) || (hay.length >= 4 && q.includes(hay)))) return 2;
  const b = typoBudget(Math.min(q.length, hay.length));
  if (b > 0 && editDistance(q, hay, b) <= b) return 1;
  return 0;
}

export interface Tags { dishTypes: string[]; cuisines: Cuisine[] }
/** a list of words as a matcher: single English words must match a whole word of the title ("egg" is not in "veggie"), phrases and Indic-script words match as text. Built once, not per dish. */
function matcher(list: readonly string[]) {
  const single = new Set<string>(), phrases: string[] = [];
  for (const w of list) { const nw = normalize(w); if (nw.includes(" ") || /[^\u0000-\u007f]/.test(nw)) phrases.push(nw); else single.add(nw); }
  return (text: string, words: Set<string>): boolean => { for (const w of words) if (single.has(w)) return true; return phrases.some((p) => text.includes(p)); };
}
const TYPE_MATCHERS = DISH_TYPES.map((d) => ({ id: d.id, hit: matcher(d.words) }));
/** the dish types and cuisines of a listing, from its title (and the restaurant's name for cuisine hints) */
export function deriveTags(title: string, category: string, restaurant = ""): Tags {
  const text = ` ${normalize(title)} `;
  const words = new Set(tokens(title));
  const found: string[] = [];
  for (const d of TYPE_MATCHERS) if (d.hit(text, words)) found.push(d.id);
  const cuisines = new Set<Cuisine>(CATEGORY_CUISINE[category] ?? []);
  for (const id of found) for (const c of BY_ID.get(id)!.cuisines) cuisines.add(c);
  const r = normalize(restaurant);
  if (/masala|tiffin|idli|dosa|south/.test(r)) cuisines.add("south_indian");
  return { dishTypes: found, cuisines: [...cuisines] };
}

/** what the typed words mean as dish types or cuisines ("pizza", "south indian"); used to say "Showing pizza" and to build a street later */
export function interpret(q: string): { dishTypes: string[]; cuisines: Cuisine[]; words: string[] } {
  const words = tokens(q).filter((w) => !STOP_WORDS.has(w));
  const dishTypes = new Set<string>();
  const cuisines = new Set<Cuisine>();
  for (const w of words) {
    for (const d of DISH_TYPES) if (d.words.some((x) => wordScore(w, normalize(x)) >= 2.5 || (w.length >= 4 && wordScore(w, normalize(x)) >= 1))) dishTypes.add(d.id);
    for (const c of CUISINES) if (w.length >= 4 && (w === c.split("_")[0] || wordScore(w, c.split("_")[0]) >= 2.5)) cuisines.add(c);
  }
  return { dishTypes: [...dishTypes], cuisines: [...cuisines], words };
}

export const ALLERGENS = ["Gluten", "Milk", "Egg", "Nuts", "Peanuts", "Soy", "Fish", "Shellfish", "Sesame"] as const;
const hasDairyWord = matcher(["cheese", "paneer", "butter", "ghee", "curd", "cream", "milk", "yogurt", "yoghurt", "lassi", "mozzarella", "khoa", "malai", "ice cream", "kulfi", "tiramisu", "custard"]);
const hasEggWord = matcher(["egg", "eggs", "omelette", "omelet", "mayo", "mayonnaise", "अंडा", "ಮೊಟ್ಟೆ"]);

export interface DietFlags { veg: boolean; nonveg: boolean; egg: boolean; vegan: boolean }
const wordsOf = (title: string) => ({ text: ` ${normalize(title)} `, words: new Set(tokens(title)) });
/** does the listing contain egg or milk products, from the allergens the restaurant listed and the words in its title? (used to hide dishes when a customer avoids them) */
export const containsEgg = (l: { title: string; allergens: string[] }): boolean => { const w = wordsOf(l.title); return l.allergens.includes("Egg") || hasEggWord(w.text, w.words); };
export const containsDairy = (l: { title: string; allergens: string[] }): boolean => { const w = wordsOf(l.title); return l.allergens.includes("Milk") || hasDairyWord(w.text, w.words); };
/**
 * Diet as far as the listing tells us. "Egg" and "vegan" are worked out from the allergens the restaurant listed and the words in the title, so they say
 * "from what the restaurant listed", never a promise. (Jain cannot be known from a listing, so it is not offered until restaurants can say so.)
 */
export function dietFlags(l: { title: string; diet: string; allergens: string[] }): DietFlags {
  const egg = containsEgg(l), veg = l.diet === "Vegetarian";
  return { veg, nonveg: l.diet === "Non-vegetarian", egg, vegan: veg && !egg && !containsDairy(l) };
}

/** warm, dark enough for white text (4.5:1 or better) */
const TILE_COLOURS = ["#9C2B1F", "#8B4513", "#6B4423", "#7C3A55", "#3F6B4B", "#2F5D73", "#5B4B8A", "#8A5A00"];
export function tileColour(key: string): string {
  let h = 0;
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return TILE_COLOURS[h % TILE_COLOURS.length];
}
/** white or near-black text, whichever reads better on this background */
export function readableOn(hex: string): "#ffffff" | "#1b1209" {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return "#ffffff";
  const n = parseInt(m[1], 16);
  const lin = (c: number) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  const L = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  return 1.05 / (L + 0.05) >= (L + 0.05) / 0.0585 ? "#ffffff" : "#1b1209"; // contrast with white against contrast with #1b1209 (luminance about 0.0085)
}
