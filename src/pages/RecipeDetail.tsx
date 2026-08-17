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
  updateRecipeTitle,
  updateRecipeCover,
  removeRecipeCover,
  deleteRecipe
} from "../lib/db";
import type { Ingredient, Recipe, RecipeBlock } from "../types/recipe";
import type { ImageBlock as ImageBlockType } from "@/types/recipe";
import { recipeRoute } from "@/router";
import { Link, useRouter } from "@tanstack/react-router";
import { RiAddFill, RiDeleteBin6Line, RiImageAddLine } from "react-icons/ri";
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
  const router = useRouter();
  const loadedRecipe = recipeRoute.useLoaderData() as Recipe | undefined;

  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [blocks, setBlocks] = useState<RecipeBlock[]>([]);
  const [title, setTitle] = useState("");
  const originalNames = useRef<Record<number, string>>({});
  const pendingNew = useRef<PendingState>({});

  const debounce = useDebouncedSave();
  const originalTitle = useRef("");

  useEffect(() => {
    if (loadedRecipe) {
      setTitle(loadedRecipe.title);
      originalTitle.current = loadedRecipe.title;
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

  const handleImageBlockChange = (id: string, patch: Partial<ImageBlockType>) => {
    setBlocks((prev) => {
      const next = prev.map((b): RecipeBlock => {
        if (b.id !== id || b.type !== "image") return b;
        return { ...b, ...patch } as ImageBlockType;
      });
      saveBlocks(recipe.id, next);
      return next;
    });
  };


  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);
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

  const handleTitleChange = (value: string) => {
    setTitle(value);

    debounce("title", () => {
      if (value.trim() === "") return;
      originalTitle.current = value;
      updateRecipeTitle(recipe.id, value);
    });
  };

  const handleTitleBlur = () => {
    if (title.trim() === "") {
      setTitle(originalTitle.current);
    }
  };

  const handleCoverSelected = () => {
    coverInputRef.current?.click();
  };


  const handleCoverChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";

    if (!file) return;

    let url: string;

    try {
      url = await fileToBase64(file);
    } catch (err) {
      console.error("Error reading cover image", err);
      return;
    }

    await updateRecipeCover(recipe.id, url);
    await router.invalidate();
  };

  const handleRemoveCover = async (
    e: React.MouseEvent
  ) => {
    e.stopPropagation();

    await removeRecipeCover(recipe.id);
    await router.invalidate();
  };

  const handleDeleteRecipe = async () => {
    const confirmed = window.confirm(
      "Delete this recipe? This action cannot be undone."
    );

    if (!confirmed) return;

    await deleteRecipe(recipe.id);

    router.navigate({ to: "/" });
  };
  return (
    <Stack w={"100%"} mx="auto" gap={6} pb={8} >
      {recipe.coverImageUrl ? (
        <Box
          position="relative"
          cursor="pointer"
          onClick={handleCoverSelected}
          _hover={{ "& .remove-cover": { opacity: 0.5 } }}

        >
          <IconButton
            className="remove-cover"
            aria-label="Remove cover"
            position="absolute"
            bottom="4"
            right="4"
            transition="opacity 0.15s"
            size="sm"
            variant="subtle"
            opacity={0}
            css={{ _icon: { color: "muted" } }}
            onClick={handleRemoveCover}
          >
            <RiDeleteBin6Line />
          </IconButton>
          <Image
            src={recipe.coverImageUrl}
            alt={recipe.title}
            w="100%"
            h={{ base: "48", md: "64", lg: "70" }}
            objectFit="cover"
          />
        </Box>
      ) : (
        <Box
          onClick={handleCoverSelected}
          w="100%"
          height="24"
          bg="accent/10"
          display="flex"
          alignItems="center"
          justifyContent="center"
          fontSize="4xl"
          _hover={{ "& .add-cover": { opacity: 1 } }}
        >
          <IconButton
            className="add-cover"
            opacity={0}
            transition="opacity 0.15s"
            variant="ghost"
            size="2xl"
            bg="transparent"
            _hover={{ bg: "transparent" }}
            css={{ _icon: { color: "accent/20" } }}
          >
            <RiImageAddLine />
          </IconButton>
        </Box>)}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={handleFileChange}
      />
      <input
        ref={coverInputRef}
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={handleCoverChange}
      />
      <Stack w={{ base: "100%", md: "90%", lg: "85%" }} mx="auto" gap={6} px={4}>

        <Stack gap={5}>
          <Breadcrumb.Root  >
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

          <Input
            value={title}
            placeholder="Recipe title"
            onChange={(e) => handleTitleChange(e.target.value)}
            onBlur={handleTitleBlur}
            fontSize="2xl"
            fontWeight="700"
            color="accent"
            bgColor="transparent"
            variant="subtle"
            _focus={{ outline: "none", boxShadow: "none", border: "none" }}
            px={0}
          />

          <Box bgColor={"accent"} w={"full"} h={"1"} />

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
                  css={{ outline: "none", boxShadow: "none", border: "none" }}
                  _focus={{ outline: "none", boxShadow: "none", border: "none" }}
                  fontWeight="semibold"
                />

                <Input
                  value={ingredient.name}
                  placeholder="Ingredient"
                  onChange={(e) => handleIngredientChange(index, "name", e.target.value)}
                  onBlur={() => handleNameBlur(index)}
                  variant="flushed"
                  css={{ outline: "none", boxShadow: "none", border: "none" }}
                  _focus={{ outline: "none", boxShadow: "none", border: "none" }}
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
                  css={{ _icon: { width: "3", height: "3", color: "red" } }}
                >
                  <RiDeleteBin6Line />
                </IconButton>
              </HStack>
            ))}

            <Button
              variant="ghost"
              justifyContent="flex-start"
              color="accent"
              fontWeight="normal"
              onClick={handleAddIngredient}
            >
              <RiAddFill /> Add ingredient
            </Button>
          </VStack>
          <Box
            h="1px"
            w="full"
            bg="subtle"
          />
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
                  onChangeImage={handleImageBlockChange}
                />
              ))}
            </Stack>
          </DragDropProvider>

          {/* Bouton pour ajouter un premier block / block à la fin */}
          <HStack>
            <Button
              variant="ghost"
              color="accent"
              fontWeight="normal"
              onClick={() => handleInsertText("below", blocks.length - 1)}
            >
              <RiAddFill /> Add text block
            </Button>
            <Button
              variant="ghost"
              color="accent"
              fontWeight="normal"
              onClick={() => handleImageSelected("below", blocks.length - 1)}
            >
              <RiAddFill /> Add image block
            </Button>
          </HStack>
        </Stack>

        <Button
          variant="ghost"
          colorPalette="red"
          alignSelf="flex-end"
          onClick={handleDeleteRecipe}
        >
          <RiDeleteBin6Line />
          Delete recipe
        </Button>
      </Stack>
    </Stack>
  );
};