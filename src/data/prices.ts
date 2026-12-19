// Indicative retail prices in Ariary, Antananarivo, late 2026.
// Every entry names its source. "estimate" means no public figure was found: the value is an
// order of magnitude derived from comparable products, shown as such in the app and meant to be
// corrected by each user.

export type PriceUnit = "kg" | "l" | "piece" | "bunch";
export interface Price { ar: number; per: PriceUnit; source: SourceKey }

export const SOURCES = {
  wfp: { label: "PAM (WFP), relevés de marché, Analamanga ou médiane nationale, août 2026", url: "https://data.humdata.org/dataset/wfp-food-prices-for-madagascar", date: "2026-08" },
  newsmada_ppn: { label: "Newsmada, « hausse des prix des PPN », mars 2026", url: "https://newsmada.com/2026/03/26/inflation-hausse-des-prix-des-ppn-a-lexception-du-riz/", date: "2026-03" },
  allafrica_eggs: { label: "allAfrica / L'Express, marché aux œufs, juillet 2026 (détail)", url: "https://fr.allafrica.com/stories/202607020181.html", date: "2026-07" },
  lexpress_food: { label: "L'Express de Madagascar, « Manger à la mesure de ses moyens », octobre 2026", url: "https://www.lexpress.mg/2026/10/alimentation-manger-la-mesure-de-ses.html", date: "2026-10" },
  lexpress_potato: { label: "L'Express de Madagascar, filière pomme de terre, octobre 2026", url: "https://www.lexpress.mg/2026/10/filiere-agricole-pommes-de-terre-du.html", date: "2026-10" },
  santesource: { label: "Santesource, marché d'Isotry, mai 2026", url: "https://santesource.com/mg/minceur", date: "2026-05" },
  combien: { label: "combien-coute.net (relevés participatifs), 2026", url: "https://www.combien-coute.net/cout-de-la-vie/madagascar/antananarivo/", date: "2026" },
  expat_guide: { label: "Voyagiste Madagascar, coût de la vie 2026 (marché d'Analakely)", url: "https://voyagiste-madagascar.com/fr/monthly-cost-of-living-in-madagascar-for-expats-full-2026-breakdown/", date: "2026" },
  pisciculture: { label: "Dossier pisciculture Madagascar 2026 (tilapia à Antananarivo)", url: "https://servafrica.fr/produit/le-dossier-pisciculture-madagascar-2026/", date: "2026" },
  rizipisciculture: { label: "Voyage Madagascar, rizipisciculture (poisson d'eau douce)", url: "https://www.voyagemadagascar.com/la-rizipisciculture-a-madagascar-une-pratique-qui-devrait-etre-une-reference", date: "2026" },
  allafrica_crab: { label: "allAfrica, filière crabe, février 2026 (prix pêcheur)", url: "https://fr.allafrica.com/stories/202602130441.html", date: "2026-02" },
  lexpress_mutton: { label: "L'Express de Madagascar, marché ovin et caprin, mai 2026", url: "https://www.lexpress.mg/2026/05/elevage-le-marche-ovin-et-caprin-en.html", date: "2026-05" },
  newsmada_meat: { label: "Newsmada, viande de bœuf et de zébu, janvier 2024", url: "https://newsmada.com/2024/01/09/consommation-le-kilo-de-la-viande-de-boeuf-a-24-000-ariary/", date: "2024-01" },
  newsmada_pork: { label: "Newsmada, viande de porc, janvier 2025", url: "https://newsmada.com/2025/01/06/viande-de-porc-aucune-hausse-malgre-la-crise/", date: "2025-01" },
  allafrica_lychee: { label: "allAfrica / L'Express, litchi au détail à Antananarivo, novembre 2025", url: "https://fr.allafrica.com/stories/202511250504.html", date: "2025-11" },
  midi_garlic: { label: "Midi Madagasikara, « L'ail, un luxe à 30 000 ariary le kilo » (date non précisée)", url: "https://midi-madagasikara.mg/condiments-lail-un-luxe-a-30-000-ariary-le-kilo/", date: "?" },
  ird_shrimp: { label: "Étude universitaire, marché de Mahabibo (crevettes fraîches, date non précisée)", url: "https://library.macmatlas.net/wp-content/uploads/tainacan-items/210/17833/Dahiarivony-Eric-Produit-halieutique.pdf", date: "?" },
  estimate: { label: "Estimation (aucun prix public trouvé)", url: "", date: "2026-12" },
} as const;
export type SourceKey = keyof typeof SOURCES;

const p = (ar: number, per: PriceUnit, source: SourceKey = "estimate"): Price => ({ ar, per, source });

export const PRICES: Record<string, Price> = {
  // Cereals and starches
  rice: p(2800, "kg", "wfp"), corn: p(2600, "kg", "wfp"), rice_flour: p(3500, "kg"), wheat_flour: p(4100, "kg", "newsmada_ppn"),
  pasta: p(6000, "kg"), vermicelli: p(8000, "kg"), bread: p(8000, "kg", "combien"),
  cassava: p(1000, "kg", "wfp"), sweet_potato: p(1500, "kg"), potato: p(2000, "kg", "lexpress_potato"), taro: p(2000, "kg"),
  yam: p(2500, "kg"), breadfruit: p(1500, "piece"),
  // Vegetables
  tomato: p(2500, "kg", "expat_guide"), onion: p(4000, "kg", "lexpress_food"), garlic: p(25000, "kg", "midi_garlic"),
  spring_onion: p(500, "bunch"), carrot: p(2500, "kg", "lexpress_food"), cabbage: p(2000, "kg"), chinese_cabbage: p(1500, "kg"),
  green_beans: p(4000, "kg", "lexpress_food"), eggplant: p(2500, "kg"), zucchini: p(3000, "kg"), pumpkin: p(1500, "kg"),
  chayote: p(1500, "kg"), cucumber: p(2500, "kg"), bell_pepper: p(6000, "kg"), leek: p(3000, "kg"), lettuce: p(1000, "piece"),
  beetroot: p(3000, "kg"), okra: p(4000, "kg"), mushroom: p(15000, "kg"), green_papaya: p(1500, "kg"), jackfruit: p(1500, "kg"),
  // Leafy greens (brèdes): the market price per bunch
  cassava_leaves: p(1500, "bunch", "santesource"), anamalao: p(1500, "bunch", "santesource"), anamamy: p(1500, "bunch", "santesource"),
  watercress: p(1500, "bunch", "santesource"), sweet_potato_leaves: p(1500, "bunch", "santesource"), mustard_greens: p(1500, "bunch", "santesource"),
  spinach: p(1500, "bunch", "santesource"), moringa: p(1500, "bunch", "santesource"), pumpkin_leaves: p(1500, "bunch", "santesource"),
  // Fruits
  banana: p(2000, "kg"), plantain: p(2000, "kg"), mango: p(2000, "piece", "expat_guide"), lychee: p(3000, "kg", "allafrica_lychee"),
  pineapple: p(3000, "piece"), papaya: p(6000, "piece", "expat_guide"), coconut: p(2000, "piece"), coconut_milk: p(12000, "l"),
  lemon: p(4000, "kg"), lime: p(4000, "kg"), orange: p(4000, "kg"), passion_fruit: p(4000, "kg"), tamarind: p(6000, "kg"),
  avocado: p(1000, "piece"), guava: p(3000, "kg"), apple: p(8000, "kg"), strawberry: p(12000, "kg"), soursop: p(5000, "piece"),
  custard_apple: p(6000, "kg"), mangosteen: p(15000, "kg"), persimmon: p(5000, "kg"), jujube: p(4000, "kg"), pear: p(6000, "kg"),
  peach: p(6000, "kg"), plum: p(6000, "kg"), grape: p(10000, "kg"), mulberry: p(8000, "kg"), melon: p(3000, "piece"), tomato_tree: p(5000, "kg"),
  // Legumes, nuts and seeds
  white_beans: p(6800, "kg", "wfp"), red_beans: p(6000, "kg", "wfp"), lentils: p(8000, "kg"), bambara: p(6400, "kg", "wfp"),
  lima_beans: p(4000, "kg", "wfp"), peas: p(8000, "kg"), peanuts: p(6000, "kg"), cashew: p(30000, "kg"), sesame: p(12000, "kg"),
  // Meat and eggs
  zebu_beef: p(22000, "kg", "newsmada_meat"), pork: p(20000, "kg", "newsmada_pork"), chicken: p(21000, "kg", "combien"),
  duck: p(25000, "kg"), foie_gras: p(120000, "kg"), goose: p(25000, "kg"), turkey: p(25000, "kg"), goat: p(22000, "kg", "lexpress_mutton"),
  lamb: p(22000, "kg", "lexpress_mutton"), rabbit: p(25000, "kg"), eggs: p(850, "piece", "allafrica_eggs"), sausage: p(24000, "kg"),
  dried_meat: p(45000, "kg"),
  // Fish and seafood
  fish: p(16000, "kg", "rizipisciculture"), tilapia: p(22000, "kg", "pisciculture"), tuna: p(20000, "kg"), shrimp: p(22000, "kg", "ird_shrimp"),
  giant_prawns: p(45000, "kg"), oysters: p(1500, "piece"), eel: p(18000, "kg"), dried_shrimp: p(40000, "kg"), crab: p(18000, "kg", "allafrica_crab"),
  lobster: p(80000, "kg"), squid: p(15000, "kg"), octopus: p(15000, "kg"), dried_fish: p(25000, "kg"),
  // Dairy
  milk: p(5200, "l", "combien"), condensed_milk: p(14000, "kg"), butter: p(40000, "kg"), cheese: p(40000, "kg"),
  yogurt: p(8000, "kg"), cream: p(30000, "l"),
  // Spices and herbs
  ginger: p(6000, "kg"), turmeric: p(10000, "kg"), vanilla: p(2500, "piece"), black_pepper: p(40000, "kg"), wild_pepper: p(120000, "kg"),
  pink_pepper: p(60000, "kg"), cinnamon: p(30000, "kg"), clove: p(40000, "kg"), nutmeg: p(1000, "piece"), chili: p(10000, "kg"),
  combava: p(500, "piece"), lemongrass: p(500, "bunch"), cilantro: p(500, "bunch"), parsley: p(500, "bunch"), mint: p(500, "bunch"),
  dill: p(500, "bunch"), basil: p(500, "bunch"), thyme: p(500, "bunch"), bay_leaf: p(500, "bunch"), ravintsara: p(500, "bunch"),
  curry: p(30000, "kg"), cumin: p(40000, "kg"),
  // Pantry
  salt: p(1500, "kg"), sugar: p(4450, "kg", "newsmada_ppn"), honey: p(20000, "l"), vegetable_oil: p(9500, "l", "wfp"),
  peanut_oil: p(14000, "l"), vinegar: p(5000, "l"), soy_sauce: p(15000, "l"), tomato_paste: p(15000, "kg"), cocoa: p(40000, "kg"),
  tea: p(30000, "kg"), coffee: p(25000, "kg"), gelatin: p(1000, "piece"), cornstarch: p(15000, "kg"), baking_powder: p(500, "piece"),
  yeast: p(30000, "kg"), water: p(0, "l"), rum: p(15000, "l"),
};
