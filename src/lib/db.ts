import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Ingredient, Recipe, RecipeBlock, RecipeInput } from '../types/recipe';

interface CookBookDB extends DBSchema {
  recipes: {
    key: string;
    value: Recipe;
    indexes: {
      'by-title': string;
      'by-customOrder': number;
    };
  };
}

const DB_NAME = 'cookbook';
const DB_VERSION = 1;
const ORDER_STEP = 1000;

let dbPromise: Promise<IDBPDatabase<CookBookDB>>;

function getDB(): Promise<IDBPDatabase<CookBookDB>> {
  if (!dbPromise) {
    dbPromise = openDB<CookBookDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const store = db.createObjectStore('recipes', {
          keyPath: 'id',
        });

        store.createIndex('by-title', 'title');
        store.createIndex('by-customOrder', 'customOrder');
      },
    });
  }

  return dbPromise;
}

export async function getAllRecipes(): Promise<Recipe[]> {
  const db = await getDB();
  return db.getAllFromIndex("recipes", "by-customOrder");
}

export async function getRecipe(id: string): Promise<Recipe | undefined> {
  const db = await getDB();
  return db.get('recipes', id);
}

export async function createRecipe(
  recipe: RecipeInput
): Promise<string> {
  const db = await getDB();

  const now = Date.now();

  const newRecipe: Recipe = {
    id: crypto.randomUUID(),
    ...recipe,
    createdAt: now,
    updatedAt: now,
    customOrder: await getNextOrder(),
  };

  await db.add("recipes", newRecipe);

  return newRecipe.id;
}

export async function updateRecipe(recipe: Recipe): Promise<void> {
  const db = await getDB();
  await db.put("recipes", recipe);
}

export async function deleteRecipe(id: string): Promise<void> {
  const db = await getDB();
  return db.delete('recipes', id);
}

async function getNextOrder(): Promise<number> {
  const db = await getDB();

  const recipes = await db.getAllFromIndex(
    "recipes",
    "by-customOrder"
  );

  if (recipes.length === 0) {
    return ORDER_STEP;
  }

  const last = recipes[recipes.length - 1];

  return last.customOrder + ORDER_STEP;
}

async function calculateOrder(
  previous?: number,
  next?: number
): Promise<number> {

  if (!previous && next) {
    return next - ORDER_STEP;
  }

  if (previous && !next) {
    return previous + ORDER_STEP;
  }

  if (previous && next) {
    const MIN_GAP = 0.000001;

    if (Math.abs(next - previous) < MIN_GAP) {
      await rebalanceOrders();
    }
    return (previous + next) / 2;
  }

  return ORDER_STEP;
}

export async function moveRecipe(
  recipeId: string,
  previousOrder?: number,
  nextOrder?: number
) {

  const db = await getDB();

  const recipe = await db.get(
    "recipes",
    recipeId
  );

  if (!recipe) return;

  recipe.customOrder = await calculateOrder(
    previousOrder,
    nextOrder
  );

  recipe.updatedAt = Date.now();

  await db.put(
    "recipes",
    recipe
  );
}

async function rebalanceOrders() {

  const db = await getDB();

  const recipes = await db.getAllFromIndex(
    "recipes",
    "by-customOrder"
  );

  const tx = db.transaction(
    "recipes",
    "readwrite"
  );

  let order = ORDER_STEP;

  for (const recipe of recipes) {

    recipe.customOrder = order;

    await tx.store.put(recipe);

    order += ORDER_STEP;
  }

  await tx.done;
}

async function getRecipeOrThrow(id: string): Promise<Recipe> {
  const db = await getDB();
  const recipe = await db.get("recipes", id);
  if (!recipe) throw new Error(`Recipe ${id} not found`);
  return recipe;
}

async function saveRecipe(recipe: Recipe): Promise<void> {
  const db = await getDB();
  await db.put("recipes", { ...recipe, updatedAt: Date.now() });
}
export async function updateRecipeTitle(
  recipeId: string,
  title: string

): Promise<void> {
  const recipe = await getRecipeOrThrow(recipeId);

  await saveRecipe({
    ...recipe,
    title,
  });
}
// ---- Ingredients ----

export async function updateIngredient(
  recipeId: string,
  index: number,
  patch: Partial<Ingredient>
): Promise<void> {
  const recipe = await getRecipeOrThrow(recipeId);
  const ingredients = recipe.ingredients.map((ing, i) =>
    i === index ? { ...ing, ...patch } : ing
  );
  await saveRecipe({ ...recipe, ingredients });
}

export async function addIngredient(
  recipeId: string,
  ingredient: Ingredient
): Promise<void> {
  const recipe = await getRecipeOrThrow(recipeId);
  await saveRecipe({
    ...recipe,
    ingredients: [...recipe.ingredients, ingredient],
  });
}

export async function removeIngredient(
  recipeId: string,
  index: number
): Promise<void> {
  const recipe = await getRecipeOrThrow(recipeId);
  await saveRecipe({
    ...recipe,
    ingredients: recipe.ingredients.filter((_, i) => i !== index),
  });
}
export async function updateBlocksOrder(
  recipeId: string,
  blocks: RecipeBlock[]
): Promise<void> {
  const recipe = await getRecipeOrThrow(recipeId);
  await saveRecipe({ ...recipe, blocks });
}

export async function updateBlock(
  recipeId: string,
  blockId: string,
  patch: Partial<RecipeBlock>
): Promise<void> {
  const recipe = await getRecipeOrThrow(recipeId);
  const blocks = recipe.blocks.map((b) =>
    b.id === blockId ? ({ ...b, ...patch } as RecipeBlock) : b
  );
  await saveRecipe({ ...recipe, blocks });
}

export async function insertBlock(
  recipeId: string,
  block: RecipeBlock,
  index: number
): Promise<void> {
  const recipe = await getRecipeOrThrow(recipeId);
  const blocks = [...recipe.blocks];
  blocks.splice(index, 0, block);
  await saveRecipe({ ...recipe, blocks });
}

export async function saveBlocks(
  recipeId: string,
  blocks: RecipeBlock[]
): Promise<void> {
  const recipe = await getRecipeOrThrow(recipeId);
  await saveRecipe({ ...recipe, blocks });
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export async function updateRecipeCover(
  recipeId: string,
  coverImageUrl: string
): Promise<void> {
  const db = await getDB();

  const recipe = await db.get("recipes", recipeId);

  if (!recipe) {
    throw new Error(`Recipe ${recipeId} not found`);
  }

  await db.put("recipes", {
    ...recipe,
    coverImageUrl,
    updatedAt: Date.now(),
  });
}

export async function removeRecipeCover(
  recipeId: string
): Promise<void> {
  const recipe = await getRecipeOrThrow(recipeId);

  await saveRecipe({
    ...recipe,
    coverImageUrl: undefined,
  });
}

export async function exportDatabase(): Promise<string> {
  const db = await getDB();

  const recipes = await db.getAll("recipes");

  return JSON.stringify({
    version: 1,
    exportedAt: Date.now(),
    recipes,
  });
}

export function downloadBackup(json: string) {
  const blob = new Blob(
    [json],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;

  const date = new Date()
    .toISOString()
    .slice(0,10);

  a.download = `cookbook-backup-${date}.json`;

  a.click();

  URL.revokeObjectURL(url);
}

export async function importDatabase(
  file: File
) {
  const text = await file.text();

  const data = JSON.parse(text);

  if (!data.recipes) {
    throw new Error("Invalid backup");
  }


  const db = await getDB();

  const tx = db.transaction(
    "recipes",
    "readwrite"
  );

  await tx.store.clear();


  for (const recipe of data.recipes) {
    await tx.store.put(recipe);
  }

  await tx.done;
}