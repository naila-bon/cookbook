import { slugify } from "@/lib/slugify";
import type { Recipe } from "@/types/recipe";
import { Box, Card, Image } from "@chakra-ui/react"
import { useSortable } from "@dnd-kit/react/sortable";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { GiBowlOfRice } from "react-icons/gi";

type SortableRecipeCardProps = {
  recipe: Recipe;
  index: number;
};

export const SortableRecipeCard = ({ recipe, index }: SortableRecipeCardProps) => {
  const coverImg = recipe.coverImageUrl ?? null
  const [element, setElement] = useState<Element | null>(null);
  const id = recipe.id
  const { isDragging } = useSortable({ id, index, element });

  return (
    <Box
      ref={setElement}
      className="item"
      data-shadow={isDragging || undefined}
      style={{ height: '100%', justifyContent: 'center' }}
    >
      <Card.Root
        height="100%"
        overflow="hidden"
        bg="surface"
        border="1px solid"
        borderColor="accent/30"
        borderRadius="xl"
        boxShadow="sm"
        transition="all 0.2s ease"
        _hover={{
          borderColor: "accent",
          boxShadow: "md",
          transform: "translateY(-3px)",
        }}
        cursor="grab"
      >
        {coverImg ? (
          <Image
            src={coverImg}
            alt={recipe.title}
            aspectRatio="16/10"
            objectFit="cover"
          />
        ) : (
          <Box
            aspectRatio="16/10"
            bg="accent/10"
            color="accent/20"
            display="flex"
            alignItems="center"
            justifyContent="center"
            fontSize="4xl"
          >
            <GiBowlOfRice />
          </Box>
        )}

        <Link
          to="/recipe/$id/$slug"
          params={{ id: recipe.id, slug: slugify(recipe.title) }}
        >
          <Card.Body
            p="4"
            display="flex"
            flexDirection="column"
            flex="1"
          >
            <Card.Title
              fontSize="md"
              fontWeight="700"
              color="foreground"
              lineClamp={2}
            >
              {recipe.title}

            </Card.Title>

            <Card.Description
              fontSize="sm"
              color="foreground/60"
            >
              {recipe.ingredients.length} ingredients
            </Card.Description>

          </Card.Body>
        </Link>
      </Card.Root>
    </Box>
  )
}

