# Nahandro

Recettes du monde entier (entrées, plats, desserts, en-cas, boissons…) réalisables uniquement avec des ingrédients disponibles à Madagascar. L'application est bilingue (français et anglais).

- `src/data/ingredients.ts` contient la liste blanche des ingrédients (FR, EN et malgache).
- `src/data/recipes.ts` contient les recettes sélectionnées.
- `src/app/api/generate/route.ts` génère des recettes avec Claude (Opus 5.5). Une sortie structurée limite les ingrédients aux identifiants de la liste blanche.

## Lancer

```bash
cp .env.example .env.local   # renseigner ANTHROPIC_API_KEY
npm install && npm run dev
```
