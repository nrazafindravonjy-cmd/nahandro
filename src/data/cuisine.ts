// Cuisine names are written in French in the recipes; this gives the English label.
const EN: Record<string, string> = {
  "Malgache": "Malagasy", "Thaïlandaise": "Thai", "Indienne": "Indian", "Mexicaine": "Mexican", "Française": "French",
  "Créole": "Creole", "Réunionnaise": "Réunion", "Chinoise": "Chinese", "Mauricienne": "Mauritian", "Polynésienne": "Polynesian",
  "Italienne": "Italian", "Marocaine": "Moroccan", "Africaine": "African", "Américaine": "American", "Vietnamienne": "Vietnamese",
  "Universelle": "Universal", "Libanaise": "Lebanese", "Laotienne": "Lao", "Indonésienne": "Indonesian", "Philippine": "Filipino",
  "Japonaise": "Japanese", "Coréenne": "Korean", "Est-africaine": "East African", "Grecque": "Greek", "Espagnole": "Spanish",
  "Portugaise": "Portuguese", "Méditerranéenne": "Mediterranean", "Hongroise": "Hungarian", "Britannique": "British",
  "Autrichienne": "Austrian", "Sénégalaise": "Senegalese", "Nigériane": "Nigerian", "Ghanéenne": "Ghanaian", "Ivoirienne": "Ivorian",
  "Camerounaise": "Cameroonian", "Kényane": "Kenyan", "Zanzibarite": "Zanzibari", "Sud-africaine": "South African",
  "Maghrébine": "Maghrebi", "Tunisienne": "Tunisian", "Brésilienne": "Brazilian", "Péruvienne": "Peruvian",
  "Vénézuélienne": "Venezuelan", "Argentine": "Argentine", "Jamaïcaine": "Jamaican", "Antillaise": "West Indian",
  "Guadeloupéenne": "Guadeloupean", "Comorienne": "Comorian", "Turque": "Turkish", "Belge": "Belgian", "Caribéenne": "Caribbean",
  "Sud-Ouest": "South-West", "Nord": "North", "Sud": "South", "Hautes Terres": "Highlands", "Bretagne": "Brittany",
};

export function cuisineLabel(cuisine: string, lang: "fr" | "en"): string {
  if (lang === "fr") return cuisine;
  return cuisine.replace(/[\p{L}-]+(?: Terres)?/gu, (w) => EN[w] ?? w);
}

/** Words of the cuisine that have no English label, for the data check. */
export const untranslatedCuisine = (cuisine: string) =>
  (cuisine.match(/[\p{L}-]+(?: Terres)?/gu) ?? []).filter((w) => !EN[w] && !["Behenjy", "Antsirabe"].includes(w));
