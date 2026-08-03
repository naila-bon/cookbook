import type { Recipe } from "@/types/recipe";
import { Badge, Box, Card, Image, Wrap } from "@chakra-ui/react"
import { useSortable } from "@dnd-kit/react/sortable";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { GiBowlOfRice } from "react-icons/gi";

type SortableRecipeCardProps = {
  recipe: Recipe;
  index: number;
};

const tagColors = [
  "blue",
  "sage",
  "mint",
  "peach",
  "sand",
  "lavender",
  "rose",
  "lemon",
] as const;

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
          bg="porcelain.50"
          border="1px solid"
          borderColor="blue.400"
          borderRadius="xl"
          boxShadow="sm"
          transition="all 0.2s"
          _hover={{
            boxShadow: "md",
            transform: "translateY(-2px)",
          }}
          cursor="grabbing"
        >
          {coverImg ? (
            <Image
              src={coverImg}
              alt={recipe.title}
              height="60"
              width="100%"
              objectFit="cover"
            />
          ) : (
            <Box
              height="60"
              bg="porcelain.150"
              display="flex"
              alignItems="center"
              justifyContent="center"
              color="chinaBlue.500"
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
              fontSize="xl"
              color="blue.400"
              fontFamily="body"
              lineClamp={1}
              minHeight="3rem"
            >
              {recipe.title}
            </Card.Title>


            <Wrap
              gap="2"
              overflow="hidden"
            >
              {recipe.ingredients.map((ingredient, index) => {
                const color = tagColors[index % tagColors.length];

                return (
                  <Badge
                    key={ingredient.name}
                    bg={`pastel.${color}.100`}
                    color={`pastel.${color}.700`}
                    letterSpacing="0.01em"
                    px="3"
                    py="1"
                    borderRadius="lg"
                  >
                    {ingredient.quantity && `${ingredient.quantity} `}
                    {ingredient.name}
                  </Badge>
                );
              })}
            </Wrap>
          </Card.Body>
      </Link>
        </Card.Root>
    </Box>
  )
}

function slugify(title: string) {
  return title
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}