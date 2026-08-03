export interface Recipe {
  id: string;
  title: string;
  ingredients: Ingredient[];
  blocks: RecipeBlock[];
  createdAt: number;
  updatedAt: number;
  coverImageUrl?: string;
  customOrder: number;
}

export interface Ingredient {
  name: string;
  quantity?: string;
}

export interface TextBlock {
  id: string;
  type: "text";
  value: string;
}

export interface ImageBlock {
  id: string;
  type: "image";
  url: string;
}

export type RecipeBlock =
  | TextBlock
  | ImageBlock;
  
export type RecipeInput = Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>;
