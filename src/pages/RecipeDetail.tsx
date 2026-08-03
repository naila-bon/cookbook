import { useEffect, useRef, useState, useCallback } from "react";
import {
  Box, Heading, HStack,
  Button, Image, VStack, Stack,
  Breadcrumb,
  IconButton,
  Input
} from "@chakra-ui/react";
import {
  updateIngredient,
  removeIngredient,
  saveBlocks,
  fileToBase64,
} from "../lib/db";
import type { Ingredient, Recipe, RecipeBlock } from "../types/recipe";

import { recipeRoute } from "@/router";
import { Link } from "@tanstack/react-router";
import { FaTrash } from "react-icons/fa";
import { move } from "@dnd-kit/helpers";
import { DragDropProvider } from "@dnd-kit/react";
import { SortableRecipeBlock } from "@/components/SortableRecipeBlock";


function useDebouncedSave(delay = 400) {
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  return useCallback(
    (key: string, fn: () => void) => {
      if (timers.current[key]) clearTimeout(timers.current[key]);
      timers.current[key] = setTimeout(fn, delay);
    },
    [delay]
  );
}

type PendingState = Record<number, boolean>;

export const RecipeDetail = () => {
  const loadedRecipe = recipeRoute.useLoaderData() as Recipe | undefined;

  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [blocks, setBlocks] = useState<RecipeBlock[]>([]);
  const originalNames = useRef<Record<number, string>>({});
  const pendingNew = useRef<PendingState>({});

  const debounce = useDebouncedSave();

  useEffect(() => {
    if (loadedRecipe) {
      setIngredients(loadedRecipe.ingredients);
      setBlocks(loadedRecipe.blocks);
      originalNames.current = Object.fromEntries(
        loadedRecipe.ingredients.map((ing, i) => [i, ing.name])
      );
      pendingNew.current = {};
    }
  }, [loadedRecipe?.id]);

  if (!loadedRecipe) {
    return <div>Recipe not found.</div>;
  }

  const recipe = loadedRecipe;

  const handleIngredientChange = (
    index: number,
    field: "quantity" | "name",
    value: string
  ) => {
    setIngredients(prev =>
      prev.map((ing, i) => (i === index ? { ...ing, [field]: value } : ing))
    );

    debounce(`${index}-${field}`, () => {
      setIngredients(current => {
        const ingredient = current[index];
        if (!ingredient) return current;
        if (field === "name" && ingredient.name.trim() === "") return current;

        updateIngredient(recipe.id, index, { [field]: ingredient[field] });
        return current;
      });
    });
  };

  const handleNameBlur = (index: number) => {
    setIngredients(prev => {
      const current = prev[index];
      if (!current) return prev;

      if (current.name.trim() === "") {
        const original = originalNames.current[index] ?? "";
        return prev.map((ing, i) => (i === index ? { ...ing, name: original } : ing));
      }

      originalNames.current[index] = current.name;
      return prev;
    });
  };

  const handleRemoveIngredient = (index: number) => {
    const isPending = pendingNew.current[index];
    setIngredients((prev) => prev.filter((_, i) => i !== index));

    const reindex = (record: Record<number, any>) => {
      const next: Record<number, any> = {};
      Object.entries(record).forEach(([key, val]) => {
        const k = Number(key);
        if (k < index) next[k] = val;
        else if (k > index) next[k - 1] = val;
      });
      return next;
    };
    originalNames.current = reindex(originalNames.current);
    pendingNew.current = reindex(pendingNew.current);

    if (!isPending) removeIngredient(recipe.id, index);
  };

  const handleAddIngredient = () => {
    const newIngredient: Ingredient = { name: "", quantity: "" };
    setIngredients((prev) => {
      const nextIndex = prev.length;
      pendingNew.current[nextIndex] = true;
      return [...prev, newIngredient];
    });
  };

  async function handleBlocksDragEnd(event: any) {
    const updated = move(blocks, event);
    setBlocks(updated);

    try {
      await saveBlocks(recipe.id, updated);
    } catch (err) {
      console.error("Error while saving the order of the blocks", err);
    }
  }

  const handleBlockTextChange = (id: string, value: string) => {
    setBlocks((prev) => {
      const next = prev.map((b) =>
        b.id === id && b.type === "text" ? { ...b, value } : b
      );

      debounce(`block-${id}`, () => {
        saveBlocks(recipe.id, next);
      });

      return next;
    });
  };

  const handleDeleteBlock = (blockId: string) => {
    setBlocks((prev) => {
      const next = prev.filter((b) => b.id !== blockId);
      saveBlocks(recipe.id, next);
      return next;
    });
  };

  const handleInsertText = (position: "above" | "below", index: number) => {
    const newBlock: RecipeBlock = {
      id: crypto.randomUUID(),
      type: "text",
      value: "",
    };

    const insertIndex = position === "above" ? index : index + 1;

    setBlocks((prev) => {
      const next = [...prev];
      next.splice(insertIndex, 0, newBlock);
      saveBlocks(recipe.id, next);
      return next;
    });
  };

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const pendingImagePosition = useRef<{ position: "above" | "below"; index: number } | null>(null);

  const handleImageSelected = (position: "above" | "below", index: number) => {
    pendingImagePosition.current = { position, index };
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";

    if (!file || !pendingImagePosition.current) return;

    const { position, index } = pendingImagePosition.current;
    pendingImagePosition.current = null;

    let url: string;
    try {
      url = await fileToBase64(file);
    } catch (err) {
      console.error("Error reading image file", err);
      return;
    }

    const newBlock: RecipeBlock = {
      id: crypto.randomUUID(),
      type: "image",
      url,
    };

    const insertIndex = position === "above" ? index : index + 1;

    setBlocks((prev) => {
      const next = [...prev];
      next.splice(insertIndex, 0, newBlock);
      saveBlocks(recipe.id, next);
      return next;
    });
  };

  return (
    <Stack w={{ base: "100%", md: "90%", lg: "80%" }} mx="auto" gap={6} pb={8}>
      {recipe.coverImageUrl && (
        <Image
          src={recipe.coverImageUrl}
          alt={recipe.title}
          w="100%"
          h={{ base: "48", md: "64", lg: "80" }}
          objectFit="cover"
          borderRadius="2xl"
        />
      )}

      {/* Input file caché, réutilisé pour tous les blocks image */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={handleFileChange}
      />

      <Stack p={4} gap={5}>
        <Breadcrumb.Root>
          <Breadcrumb.List>
            <Breadcrumb.Item>
              <Breadcrumb.Link asChild>
                <Link to="/">Cookbook</Link>
              </Breadcrumb.Link>
            </Breadcrumb.Item>
            <Breadcrumb.Separator />
            <Breadcrumb.Item>
              <Breadcrumb.CurrentLink>{recipe.title}</Breadcrumb.CurrentLink>
            </Breadcrumb.Item>
          </Breadcrumb.List>
        </Breadcrumb.Root>

        <Heading size="2xl" color="blue.500">
          {recipe.title}
        </Heading>

        <Box bgColor={"blue.500"} w={"full"} h={1} />

        {/* Ingredients */}
        <Heading size="md">Ingredients</Heading>

        <VStack align="stretch" gap={2} w={"fit-content"}>
          {ingredients.map((ingredient, index) => (
            <HStack
              key={index}
              align="center"
              _hover={{ "& .delete-button": { opacity: 1 } }}
              w="100%"
            >
              <Input
                value={ingredient.quantity ?? ""}
                placeholder="Qty"
                onChange={(e) => handleIngredientChange(index, "quantity", e.target.value)}
                w="24"
                flexShrink={0}
                variant="flushed"
                fontWeight="semibold"
              />

              <Input
                value={ingredient.name}
                placeholder="Ingredient"
                onChange={(e) => handleIngredientChange(index, "name", e.target.value)}
                onBlur={() => handleNameBlur(index)}
                variant="flushed"
                minW="64"
                flex="1"
              />

              <IconButton
                className="delete-button"
                aria-label="Delete ingredient"
                onClick={() => handleRemoveIngredient(index)}
                opacity={0}
                transition="opacity 0.15s"
                variant="ghost"
                size="2xs"
                flexShrink={0}
                bg="transparent"
                _hover={{ bg: "transparent" }}
                css={{ _icon: { width: "3", height: "3", color: "blue.500" } }}
              >
                <FaTrash />
              </IconButton>
            </HStack>
          ))}

          <Button
            variant="ghost"
            justifyContent="flex-start"
            color="blue.500"
            fontWeight="normal"
            onClick={handleAddIngredient}
          >
            + Add ingredient
          </Button>
        </VStack>

        {/* Blocks */}
        <DragDropProvider onDragEnd={handleBlocksDragEnd}>
          <Stack gap={3}>
            {blocks.map((block, index) => (
              <SortableRecipeBlock
                key={block.id}
                id={block.id}
                block={block}
                index={index}
                onChangeText={handleBlockTextChange}
                onInsertAbove={(type) =>
                  type === "text"
                    ? handleInsertText("above", index)
                    : handleImageSelected("above", index)
                }
                onInsertBelow={(type) =>
                  type === "text"
                    ? handleInsertText("below", index)
                    : handleImageSelected("below", index)
                }
                onImageSelected={(position) => handleImageSelected(position, index)}
                onDelete={() => handleDeleteBlock(block.id)}
              />
            ))}
          </Stack>
        </DragDropProvider>

        {/* Bouton pour ajouter un premier block / block à la fin */}
        <HStack>
          <Button
            variant="ghost"
            color="blue.500"
            fontWeight="normal"
            onClick={() => handleInsertText("below", blocks.length - 1)}
          >
            + Add text block
          </Button>
          <Button
            variant="ghost"
            color="blue.500"
            fontWeight="normal"
            onClick={() => handleImageSelected("below", blocks.length - 1)}
          >
            + Add image block
          </Button>
        </HStack>
      </Stack>
    </Stack>
  );
};