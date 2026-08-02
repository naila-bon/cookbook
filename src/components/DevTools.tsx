import { useState } from "react";
import { Button, HStack, Text } from "@chakra-ui/react";
import {
  createRecipe,
  deleteRecipe,
  getAllRecipes,
} from "../lib/db";
import { FIXTURES } from "../lib/fixtures";

export default function DevTools() {
  if (!import.meta.env.DEV) return null;

  const [loading, setLoading] = useState(false);

  const handleSeed = async () => {
    setLoading(true);

    try {
      for (const recipe of FIXTURES) {
        await createRecipe(recipe);
      }

      console.log(`${FIXTURES.length} recipes imported`);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = async () => {
    setLoading(true);

    try {
      const recipes = await getAllRecipes();

      await Promise.all(recipes.map((recipe) => deleteRecipe(recipe.id)));

      console.log(`🗑️ ${recipes.length} recipes deleted`);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <HStack
      position="fixed"
      bottom={4}
      right={4}
      bg="yellow.100"
      borderWidth="1px"
      borderColor="yellow.400"
      borderRadius="md"
      px={3}
      py={2}
      gap={3}
      zIndex={9999}
      shadow="md"
    >
      <Text fontSize="xs" fontWeight="bold">
        DEV
      </Text>

      <Button
        size="xs"
        colorPalette="green"
        loading={loading}
        onClick={handleSeed}
      >
        Seed
      </Button>

      <Button
        size="xs"
        colorPalette="red"
        variant="outline"
        loading={loading}
        onClick={handleClear}
      >
        Clear
      </Button>
    </HStack>
  );
}