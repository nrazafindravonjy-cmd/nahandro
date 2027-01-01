import { DETAILED_STEPS } from "./steps";
import { parseQuantity } from "./quantity";
import type { Recipe } from "@/lib/types";
import { WORLD_RECIPES } from "./recipes-world";
import { MG_RECIPES } from "./recipes-mg";
import { ASIA_RECIPES } from "./recipes-asia";
import { EUROPE_RECIPES } from "./recipes-europe";
import { AFRICA_AMERICAS_RECIPES } from "./recipes-africa-americas";
import { EVERYDAY_RECIPES } from "./recipes-everyday";
import { BATCH6_RECIPES } from "./recipes-batch6";
import { BATCH7_RECIPES } from "./recipes-batch7";
import { ITALY_RECIPES } from "./recipes-italy";
import { SPAIN_MEXICO_RECIPES } from "./recipes-spain-mexico";

type Ing = Recipe["ingredients"][number];
// i(id, qty, noteFr, noteEn). An empty noteFr means noteEn is the English quantity.
const TR: Record<string, string> = { "selon goût": "to taste", "pour servir": "to serve" };
const i = (id: string, q: string, fr?: string, en?: string): Ing => {
  if (fr === "") return { id, quantity: { fr: q, en: en ?? q } } as Ing;
  return { id, quantity: { fr: q, en: q.replace(",", ".") }, ...(fr ? { note: { fr, en: en ?? TR[fr] ?? fr } } : {}) } as Ing;
};
const s = (fr: string, en: string, timerMinutes?: number) => ({ fr, en, ...(timerMinutes ? { timerMinutes } : {}) });

const MALAGASY_CLASSICS: Recipe[] = [
  {
    slug: "romazava", cuisine: "Malgache", course: "main", servings: 4, prepMinutes: 15, cookMinutes: 60, difficulty: "easy",
    title: { fr: "Romazava", en: "Romazava (beef & greens broth)" },
    description: { fr: "Le plat national : bouillon de zébu aux brèdes, dont la brède mafane qui picote la langue.", en: "Madagascar's national dish: zebu broth with leafy greens, including tingling paracress." },
    ingredients: [i("zebu_beef", "600 g", "en cubes", "cubed"), i("tomato", "3"), i("onion", "1"), i("garlic", "3 gousses", "", "3 cloves"), i("ginger", "1 morceau de 3 cm", "", "3 cm piece"), i("anamalao", "1 botte", "", "1 bunch"), i("anamamy", "1 botte", "", "1 bunch"), i("mustard_greens", "1 botte", "", "1 bunch"), i("vegetable_oil", "2 c. à soupe", "", "2 tbsp"), i("salt", "selon goût", "", "to taste"), i("water", "1,5 L"), i("rice", "400 g", "pour servir", "to serve")],
    steps: [
      s("Faites dorer la viande dans l'huile, dans une marmite, à feu vif.", "Brown the beef in oil in a pot over high heat.", 8),
      s("Ajoutez l'oignon, l'ail et le gingembre pilés, puis les tomates en dés ; laissez compoter.", "Add the crushed onion, garlic and ginger, then the diced tomatoes; let them soften.", 5),
      s("Couvrez d'eau, salez et laissez mijoter jusqu'à ce que la viande soit tendre.", "Cover with water, season and simmer until the beef is tender.", 40),
      s("Ajoutez les brèdes lavées et hachées grossièrement, en terminant par l'anamalao.", "Add the washed, roughly chopped greens, finishing with the paracress.", 10),
      s("Servez bien chaud avec du riz blanc.", "Serve piping hot with white rice."),
    ],
    tips: { fr: "Accompagnez d'un rougail de tomate pimenté.", en: "Serve with a spicy tomato rougail." },
  },
  {
    slug: "ravitoto-sy-henakisoa", cuisine: "Malgache", course: "main", servings: 4, prepMinutes: 20, cookMinutes: 90, difficulty: "medium",
    title: { fr: "Ravitoto sy henakisoa", en: "Pounded cassava leaves with pork" },
    description: { fr: "Feuilles de manioc pilées mijotées longuement avec du porc et du lait de coco.", en: "Pounded cassava leaves slow-cooked with pork and coconut milk." },
    ingredients: [i("cassava_leaves", "500 g", "pilées", "pounded"), i("pork", "600 g", "poitrine en morceaux", "belly, cut up"), i("garlic", "5 gousses", "", "5 cloves"), i("onion", "1"), i("coconut_milk", "400 ml"), i("salt", "selon goût", "", "to taste"), i("water", "1 L"), i("rice", "400 g", "pour servir", "to serve")],
    steps: [
      s("Faites revenir le porc à sec jusqu'à ce qu'il rende sa graisse et dore.", "Fry the pork in a dry pot until it renders its fat and browns.", 15),
      s("Ajoutez l'oignon et l'ail pilés, puis le ravitoto ; mélangez bien.", "Add the crushed onion and garlic, then the cassava leaves; stir well."),
      s("Mouillez avec l'eau, salez et laissez mijoter à couvert en remuant de temps en temps.", "Add the water, season and simmer covered, stirring occasionally.", 60),
      s("Versez le lait de coco et poursuivez la cuisson à feu doux.", "Pour in the coconut milk and cook gently a little longer.", 15),
    ],
  },
  {
    slug: "akoho-sy-voanio", cuisine: "Malgache", course: "main", servings: 4, prepMinutes: 15, cookMinutes: 45, difficulty: "easy",
    title: { fr: "Akoho sy voanio", en: "Chicken in coconut sauce" },
    description: { fr: "Poulet mijoté au lait de coco, gingembre et curcuma, spécialité des côtes.", en: "Chicken simmered in coconut milk with ginger and turmeric, a coastal classic." },
    ingredients: [i("chicken", "1 (1,2 kg)", "en morceaux", "cut into pieces"), i("coconut_milk", "400 ml"), i("tomato", "2"), i("onion", "1"), i("garlic", "3 gousses", "", "3 cloves"), i("ginger", "2 cm"), i("turmeric", "1 c. à café", "", "1 tsp"), i("vegetable_oil", "2 c. à soupe", "", "2 tbsp"), i("salt", "selon goût", "", "to taste")],
    steps: [
      s("Faites dorer le poulet dans l'huile, puis réservez.", "Brown the chicken in oil, then set aside.", 10),
      s("Faites revenir l'oignon, l'ail, le gingembre et le curcuma, puis ajoutez les tomates.", "Fry onion, garlic, ginger and turmeric, then add the tomatoes.", 5),
      s("Remettez le poulet, versez le lait de coco et laissez mijoter à couvert.", "Return the chicken, add the coconut milk and simmer covered.", 30),
    ],
  },
  {
    slug: "salade-papaye-verte", cuisine: "Thaïlandaise", course: "starter", servings: 4, prepMinutes: 20, cookMinutes: 0, difficulty: "easy",
    title: { fr: "Salade de papaye verte", en: "Green papaya salad" },
    description: { fr: "Inspirée du som tam thaï : croquante, acidulée et pimentée.", en: "Inspired by Thai som tam: crunchy, tangy and spicy." },
    ingredients: [i("green_papaya", "1 petite", "", "1 small"), i("carrot", "1"), i("tomato", "2"), i("green_beans", "100 g"), i("dried_shrimp", "2 c. à soupe", "", "2 tbsp"), i("peanuts", "50 g", "grillées", "roasted"), i("garlic", "2 gousses", "", "2 cloves"), i("chili", "1 à 2", "", "1 to 2"), i("lime", "2"), i("sugar", "1 c. à soupe", "", "1 tbsp"), i("soy_sauce", "1 c. à soupe", "", "1 tbsp")],
    steps: [
      s("Râpez la papaye et la carotte en fine julienne.", "Shred the papaya and carrot into fine strips."),
      s("Pilez l'ail, le piment, les crevettes séchées et le sucre au mortier.", "Pound garlic, chili, dried shrimp and sugar in a mortar."),
      s("Ajoutez les haricots, les tomates, le jus de citron vert et la sauce soja, et pilez légèrement.", "Add beans, tomatoes, lime juice and soy sauce, and bruise lightly."),
      s("Mélangez avec la papaye, puis parsemez d'arachides.", "Toss with the papaya and top with peanuts."),
    ],
  },
  {
    slug: "achards-legumes", cuisine: "Malgache / Indienne", course: "side", servings: 6, prepMinutes: 25, cookMinutes: 5, difficulty: "easy",
    title: { fr: "Lasary (achards de légumes)", en: "Lasary (vegetable pickle)" },
    description: { fr: "Légumes croquants au curcuma et vinaigre, l'accompagnement incontournable du riz.", en: "Crunchy turmeric-vinegar vegetables, the essential side for rice." },
    ingredients: [i("carrot", "3"), i("cabbage", "1/4"), i("green_beans", "150 g"), i("onion", "1"), i("garlic", "3 gousses", "", "3 cloves"), i("ginger", "2 cm"), i("turmeric", "1 c. à café", "", "1 tsp"), i("chili", "1"), i("vinegar", "4 c. à soupe", "", "4 tbsp"), i("vegetable_oil", "4 c. à soupe", "", "4 tbsp"), i("salt", "1 c. à café", "", "1 tsp")],
    steps: [
      s("Taillez les légumes en bâtonnets fins, salez-les et laissez dégorger.", "Cut vegetables into thin sticks, salt them and let them sweat.", 15),
      s("Pressez-les pour retirer l'eau.", "Squeeze out the water."),
      s("Chauffez l'huile avec l'ail, le gingembre, le curcuma et le piment pendant une minute.", "Heat oil with garlic, ginger, turmeric and chili for one minute.", 1),
      s("Versez sur les légumes, ajoutez le vinaigre, mélangez et laissez reposer au frais.", "Pour over the vegetables, add vinegar, mix and chill."),
    ],
  },
  {
    slug: "mofo-gasy", cuisine: "Malgache", course: "breakfast", servings: 6, prepMinutes: 15, cookMinutes: 20, difficulty: "medium",
    title: { fr: "Mofo gasy", en: "Mofo gasy (rice pancakes)" },
    description: { fr: "Petits pains de riz sucrés au lait de coco, cuits dans un moule à alvéoles.", en: "Sweet rice-flour cakes with coconut milk, cooked in a dimpled pan." },
    ingredients: [i("rice_flour", "250 g"), i("coconut_milk", "200 ml"), i("water", "150 ml"), i("sugar", "80 g"), i("yeast", "1 c. à café", "", "1 tsp"), i("vegetable_oil", "pour le moule", "", "for the pan")],
    steps: [
      s("Mélangez la farine, le sucre et la levure, puis ajoutez le lait de coco et l'eau tiède.", "Mix flour, sugar and yeast, then add coconut milk and warm water."),
      s("Laissez lever la pâte dans un endroit tiède.", "Let the batter rise somewhere warm.", 60),
      s("Huilez le moule bien chaud, remplissez les alvéoles, couvrez et cuisez jusqu'à ce que le dessous soit doré.", "Oil the hot pan, fill the cups, cover and cook until golden underneath.", 4),
      s("Assemblez les demi-sphères deux par deux et servez avec un café.", "Pair the halves and serve with coffee."),
    ],
  },
  {
    slug: "koba-akondro", cuisine: "Malgache", course: "dessert", servings: 6, prepMinutes: 30, cookMinutes: 120, difficulty: "medium",
    title: { fr: "Koba akondro", en: "Koba akondro (banana-peanut cake)" },
    description: { fr: "Gâteau de banane, farine de riz et arachides, cuit en feuilles de bananier.", en: "Banana, rice flour and peanut cake, steamed in banana leaves." },
    ingredients: [i("banana", "6 bien mûres", "", "6 very ripe"), i("rice_flour", "300 g"), i("peanuts", "200 g", "grillées et concassées", "roasted, crushed"), i("sugar", "100 g"), i("vanilla", "1 gousse", "", "1 pod"), i("water", "selon besoin", "", "as needed")],
    steps: [
      s("Écrasez les bananes, puis ajoutez le sucre, les graines de vanille et la farine de riz.", "Mash the bananas, then add sugar, vanilla seeds and rice flour."),
      s("Incorporez les arachides pour obtenir une pâte épaisse.", "Fold in the peanuts to form a thick dough."),
      s("Formez des boudins, enveloppez-les dans des feuilles de bananier et ficelez-les.", "Shape into logs, wrap in banana leaves and tie."),
      s("Faites-les cuire dans l'eau bouillante, puis laissez refroidir avant de trancher.", "Boil until set, then cool before slicing.", 120),
    ],
  },
  {
    slug: "samosas-boeuf", cuisine: "Indienne / Malgache", course: "snack", servings: 20, prepMinutes: 40, cookMinutes: 20, difficulty: "medium",
    title: { fr: "Sambos au zébu", en: "Zebu beef samosas" },
    description: { fr: "Les fameux sambos des gargotes, croustillants et épicés.", en: "The famous crispy, spiced street-food samosas." },
    ingredients: [i("wheat_flour", "250 g"), i("water", "120 ml"), i("zebu_beef", "300 g", "haché", "minced"), i("onion", "2"), i("garlic", "2 gousses", "", "2 cloves"), i("ginger", "2 cm"), i("curry", "1 c. à café", "", "1 tsp"), i("cilantro", "1 petite botte", "", "1 small bunch"), i("salt", "selon goût", "", "to taste"), i("vegetable_oil", "pour friture", "", "for frying")],
    steps: [
      s("Pétrissez la farine, l'eau et une pincée de sel ; laissez reposer.", "Knead flour, water and a pinch of salt; let rest.", 20),
      s("Faites revenir la viande avec l'oignon, l'ail, le gingembre et le curry, puis ajoutez la coriandre.", "Cook beef with onion, garlic, ginger and curry, then add cilantro.", 10),
      s("Étalez la pâte finement, découpez des bandes et pliez-les en triangles farcis.", "Roll the dough thin, cut strips and fold into filled triangles."),
      s("Faites frire jusqu'à ce qu'ils soient dorés.", "Deep-fry until golden.", 4),
    ],
  },
  {
    slug: "tacos-poisson", cuisine: "Mexicaine", course: "main", servings: 4, prepMinutes: 25, cookMinutes: 10, difficulty: "easy",
    title: { fr: "Tacos de poisson, salsa mangue", en: "Fish tacos with mango salsa" },
    description: { fr: "Galettes de maïs maison, poisson grillé et salsa mangue-avocat.", en: "Homemade corn tortillas, grilled fish and mango-avocado salsa." },
    ingredients: [i("corn", "250 g de farine de maïs", "", "250 g corn flour"), i("water", "200 ml"), i("fish", "500 g"), i("mango", "1"), i("avocado", "1"), i("onion", "1/2", "rouge", "red"), i("lime", "2"), i("chili", "1"), i("cilantro", "1 botte", "", "1 bunch"), i("cumin", "1 c. à café", "", "1 tsp"), i("salt", "selon goût", "", "to taste"), i("vegetable_oil", "1 c. à soupe", "", "1 tbsp")],
    steps: [
      s("Mélangez la farine de maïs, l'eau chaude et le sel, formez des boules et aplatissez-les.", "Mix corn flour, hot water and salt, form balls and flatten them."),
      s("Cuisez les galettes à sec dans une poêle chaude.", "Cook the tortillas in a dry hot pan.", 2),
      s("Coupez la mangue, l'avocat et l'oignon en dés, puis assaisonnez de citron vert, piment et coriandre.", "Dice mango, avocado and onion, then season with lime, chili and cilantro."),
      s("Assaisonnez le poisson au cumin et faites-le griller.", "Season the fish with cumin and grill it.", 6),
      s("Garnissez les galettes de poisson et de salsa.", "Fill the tortillas with fish and salsa."),
    ],
  },
  {
    slug: "dal-lentilles-coco", cuisine: "Indienne", course: "main", servings: 4, prepMinutes: 10, cookMinutes: 30, difficulty: "easy",
    title: { fr: "Dal de lentilles au coco", en: "Coconut lentil dal" },
    description: { fr: "Lentilles fondantes au curcuma, gingembre et lait de coco.", en: "Creamy lentils with turmeric, ginger and coconut milk." },
    ingredients: [i("lentils", "250 g"), i("coconut_milk", "200 ml"), i("tomato", "2"), i("onion", "1"), i("garlic", "3 gousses", "", "3 cloves"), i("ginger", "2 cm"), i("turmeric", "1 c. à café", "", "1 tsp"), i("cumin", "1 c. à café", "", "1 tsp"), i("vegetable_oil", "2 c. à soupe", "", "2 tbsp"), i("water", "800 ml"), i("salt", "selon goût", "", "to taste"), i("cilantro", "pour servir", "", "to serve")],
    steps: [
      s("Faites revenir l'oignon, l'ail, le gingembre et les épices dans l'huile.", "Fry onion, garlic, ginger and spices in oil.", 4),
      s("Ajoutez les tomates, les lentilles rincées et l'eau, puis laissez cuire.", "Add tomatoes, rinsed lentils and water, then cook.", 20),
      s("Versez le lait de coco, salez et laissez épaissir.", "Add coconut milk, season and let thicken.", 5),
    ],
  },
  {
    slug: "crevettes-vanille", cuisine: "Française / Malgache", course: "main", servings: 4, prepMinutes: 10, cookMinutes: 15, difficulty: "easy",
    title: { fr: "Crevettes à la vanille", en: "Vanilla shrimp" },
    description: { fr: "Crevettes poêlées dans une crème à la vanille de Madagascar.", en: "Pan-fried shrimp in a Madagascar vanilla cream sauce." },
    ingredients: [i("shrimp", "600 g", "décortiquées", "peeled"), i("vanilla", "1 gousse", "", "1 pod"), i("cream", "200 ml"), i("butter", "30 g"), i("garlic", "2 gousses", "", "2 cloves"), i("lime", "1"), i("salt", "selon goût", "", "to taste"), i("black_pepper", "selon goût", "", "to taste"), i("rice", "300 g", "pour servir", "to serve")],
    steps: [
      s("Fendez la gousse de vanille et faites infuser la crème à feu doux.", "Split the vanilla pod and infuse it in the cream over low heat.", 10),
      s("Saisissez les crevettes et l'ail dans le beurre.", "Sear the shrimp and garlic in butter.", 3),
      s("Versez la crème vanillée, ajoutez un trait de citron vert, puis salez et poivrez.", "Add the vanilla cream, a squeeze of lime, salt and pepper.", 2),
    ],
  },
  {
    slug: "jus-tamarin-gingembre", cuisine: "Malgache", course: "drink", servings: 4, prepMinutes: 10, cookMinutes: 10, difficulty: "easy",
    title: { fr: "Jus de tamarin au gingembre", en: "Tamarind ginger drink" },
    description: { fr: "Boisson rafraîchissante, acidulée et épicée.", en: "A refreshing tangy, spicy drink." },
    ingredients: [i("tamarind", "150 g"), i("ginger", "4 cm"), i("sugar", "100 g"), i("water", "1 L"), i("lime", "1")],
    steps: [
      s("Faites tremper le tamarin dans l'eau chaude, puis pressez-le pour extraire la pulpe.", "Soak tamarind in hot water, then squeeze out the pulp.", 10),
      s("Filtrez, puis ajoutez le gingembre râpé, le sucre et le citron vert.", "Strain, then add grated ginger, sugar and lime."),
      s("Servez très frais.", "Serve well chilled."),
    ],
  },
  {
    slug: "bananes-flambees", cuisine: "Créole", course: "dessert", servings: 4, prepMinutes: 5, cookMinutes: 10, difficulty: "easy",
    title: { fr: "Bananes flambées vanille-rhum", en: "Vanilla rum flambéed bananas" },
    description: { fr: "Bananes caramélisées, flambées au rhum et parfumées à la vanille.", en: "Caramelized bananas flambéed with rum and scented with vanilla." },
    ingredients: [i("banana", "4"), i("butter", "30 g"), i("sugar", "3 c. à soupe", "", "3 tbsp"), i("vanilla", "1/2 gousse", "", "1/2 pod"), i("rum", "4 c. à soupe", "", "4 tbsp"), i("lime", "1/2")],
    steps: [
      s("Faites fondre le beurre avec le sucre et la vanille jusqu'au caramel blond.", "Melt butter with sugar and vanilla to a light caramel.", 3),
      s("Ajoutez les bananes coupées en deux et faites-les dorer.", "Add halved bananas and brown them.", 4),
      s("Versez le rhum, flambez, puis arrosez de citron vert.", "Add rum, flambé, then finish with lime."),
    ],
  },
];

const ALL: Recipe[] = [...MALAGASY_CLASSICS, ...MG_RECIPES, ...WORLD_RECIPES, ...ASIA_RECIPES, ...EUROPE_RECIPES, ...AFRICA_AMERICAS_RECIPES, ...EVERYDAY_RECIPES, ...BATCH6_RECIPES, ...BATCH7_RECIPES, ...ITALY_RECIPES, ...SPAIN_MEXICO_RECIPES];

export const RECIPES: Recipe[] = ALL.map((r) => ({
  ...r,
  steps: DETAILED_STEPS[r.slug]?.map(([fr, en, timer]) => ({ fr, en, ...(timer ? { timerMinutes: timer } : {}) })) ?? r.steps,
  ingredients: r.ingredients.map((i) => ({ ...i, amount: parseQuantity(i.quantity.fr) })),
}));
