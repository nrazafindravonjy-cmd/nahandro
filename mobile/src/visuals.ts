// Without photos, each dish gets an emoji "plate" chosen from its course, title and main ingredient.
import type { Recipe } from "./data";
import { INGREDIENT_MAP, RECIPES } from "./data";

const ING_EMOJI: Record<string, string> = {
  rice: "🍚", corn: "🌽", pasta: "🍜", bread: "🍞", wheat_flour: "🌾", rice_flour: "🌾", cassava: "🍠", sweet_potato: "🍠",
  potato: "🥔", taro: "🥔", yam: "🥔", tomato: "🍅", onion: "🧅", garlic: "🧄", spring_onion: "🌱", carrot: "🥕",
  cabbage: "🥬", chinese_cabbage: "🥬", green_beans: "🫛", eggplant: "🍆", zucchini: "🥒", pumpkin: "🎃", cucumber: "🥒",
  bell_pepper: "🫑", leek: "🥬", lettuce: "🥬", mushroom: "🍄", avocado: "🥑", banana: "🍌", plantain: "🍌", mango: "🥭",
  pineapple: "🍍", coconut: "🥥", coconut_milk: "🥥", lemon: "🍋", lime: "🍋", orange: "🍊", strawberry: "🍓", apple: "🍎", pear: "🍐", peach: "🍑", plum: "🍑", grape: "🍇", mulberry: "🫐", melon: "🍈", soursop: "🍈", custard_apple: "🍈", mangosteen: "🟣", persimmon: "🍅", jujube: "🔴",
  peanuts: "🥜", cashew: "🥜", zebu_beef: "🥩", pork: "🥓", chicken: "🍗", duck: "🦆", lamb: "🍖", goat: "🍖", eggs: "🥚",
  sausage: "🌭", fish: "🐟", tilapia: "🐟", tuna: "🐟", shrimp: "🦐", dried_shrimp: "🦐", crab: "🦀", lobster: "🦞", giant_prawns: "🦐", oysters: "🦪", eel: "🐍", foie_gras: "🦆", condensed_milk: "🥫", vermicelli: "🍜", pumpkin_leaves: "🥬",
  squid: "🦑", octopus: "🐙", milk: "🥛", butter: "🧈", cheese: "🧀", honey: "🍯", chili: "🌶️", ginger: "🫚",
  coffee: "☕", tea: "🍵", cocoa: "🍫", sugar: "🍬", salt: "🧂", water: "💧", vanilla: "🌿", rum: "🥃",
};
const CATEGORY_EMOJI: Record<string, string> = {
  cereal: "🌾", tuber: "🥔", vegetable: "🥦", leafy: "🥬", fruit: "🍑", legume: "🫘", meat: "🥩", seafood: "🐟",
  dairy: "🥛", spice: "🌿", pantry: "🫙",
};

export function ingredientEmoji(id: string) {
  return ING_EMOJI[id] ?? CATEGORY_EMOJI[INGREDIENT_MAP.get(id)?.category ?? ""] ?? "🥄";
}

const TITLE_RULES: [RegExp, string][] = [
  [/soupe|bouillon|velout|lasopy|harira|pho|phở|minestrone|tom /i, "🍲"],
  [/salade|taboul/i, "🥗"], [/curry|cari|dal|colombo/i, "🍛"], [/pizza/i, "🍕"], [/tacos|quesadilla/i, "🌮"],
  [/burger|galettes de haricots/i, "🍔"], [/crêpe|pancake|gaufre|pain perdu/i, "🥞"], [/beignet|mofo|menakely|mandazi|churros/i, "🍩"],
  [/cookie|sablé|madeleine/i, "🍪"], [/gâteau|cake|bread|brownie|koba|tarte|crumble|clafoutis/i, "🍰"],
  [/glace|sorbet/i, "🍨"], [/flan|crème|panna|kheer|île|riz au lait/i, "🍮"], [/chocolat/i, "🍫"],
  [/café|coffee/i, "☕"], [/thé|infusion|chaï|chai/i, "🍵"], [/rhum|punch/i, "🍹"], [/jus|nectar|limonade|smoothie|lassi|yaourt à boire|horchata/i, "🧃"],
  [/brochette|masikita|satay|souvlaki|kebab/i, "🍢"], [/nems|raviolis|sambos|samosa|empanada/i, "🥟"], [/œuf|omelette|oeuf/i, "🍳"],
  [/riz|biryani|paella|pilau|jollof|nasi|bibimbap|bol/i, "🍚"], [/nouilles|mi sao|pâtes|pad|lasagne|carbonara|japchae/i, "🍝"],
];
const COURSE_EMOJI: Record<Recipe["course"], string> = {
  starter: "🥗", main: "🍲", side: "🥘", dessert: "🍰", snack: "🥨", breakfast: "🥐", drink: "🥤",
};

export function dishEmoji(r: Recipe) {
  for (const [re, e] of TITLE_RULES) if (re.test(r.title.fr)) return e;
  const main = r.ingredients.find((i) => ING_EMOJI[i.id] && !["salt", "water", "vegetable_oil", "onion", "garlic", "sugar"].includes(i.id));
  return main ? ING_EMOJI[main.id] : COURSE_EMOJI[r.course];
}

// Every recipe gets its own look: main emoji, a small side emoji, and a plate tint.
// Assigned once over the whole list so that no two recipes share the same combination.
const PLATES = [
  "#F1E6A6", "#DCE4C3", "#F6D98B", "#CFDDB4", "#EDE0A0", "#E3E9CF", "#F3C9A0", "#D6E7D0",
  "#F7E3B5", "#C8DCC0", "#EBD27A", "#E6EEC8", "#F2D7B8", "#BFD7B5", "#FAEDC4", "#D9E2A8",
];
const BORING = new Set(["salt", "water", "vegetable_oil", "sugar", "black_pepper"]);
const hash = (t: string) => { let h = 0; for (const ch of t) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };

export type Look = { main: string; side: string | null; bg: string };
const LOOKS = new Map<string, Look>();
{
  const used = new Set<string>();
  const pairs = new Set<string>();
  for (const r of RECIPES) {
    const main = dishEmoji(r);
    const sides = [...new Set(r.ingredients.filter((i) => !BORING.has(i.id)).map((i) => ingredientEmoji(i.id)))].filter((e) => e !== main);
    const h = hash(r.slug);
    let pick: Look | null = null;
    // Prefer an emoji pair nobody has yet; only then fall back to a different plate tint.
    const fresh = sides.filter((e) => !pairs.has(`${main}|${e}`));
    for (const side of [...fresh, ...sides, null]) {
      for (let k = 0; k < PLATES.length && !pick; k++) {
        const bg = PLATES[(h + k) % PLATES.length];
        const key = `${main}|${side}|${bg}`;
        if (!used.has(key)) { used.add(key); pairs.add(`${main}|${side}`); pick = { main, side, bg }; }
      }
      if (pick) break;
    }
    LOOKS.set(r.slug, pick ?? { main, side: sides[0] ?? null, bg: PLATES[h % PLATES.length] });
  }
}
export function recipeLook(r: Recipe): Look {
  return LOOKS.get(r.slug) ?? { main: dishEmoji(r), side: null, bg: PLATES[hash(r.slug) % PLATES.length] };
}
export const plateColor = (slug: string) => LOOKS.get(slug)?.bg ?? PLATES[hash(slug) % PLATES.length];
