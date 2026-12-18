// Without photos, each dish gets an emoji "plate" chosen from its course, title and main ingredient.
import type { Recipe } from "./data";
import { INGREDIENT_MAP } from "./data";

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

// Soft plate background, stable per recipe.
const PLATES = ["#F1E6A6", "#DCE4C3", "#F6EBC4", "#CFDDB4", "#EDE0A0", "#E3E9CF"];
export function plateColor(slug: string) {
  let h = 0;
  for (const ch of slug) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return PLATES[h % PLATES.length];
}
