import { SortableRecipeCard } from "@/components/SortableRecipeCard";
import { homeRoute } from "@/router";
import { useEffect, useState } from 'react';
import { DragDropProvider } from '@dnd-kit/react';
import { move } from '@dnd-kit/helpers';
import { moveRecipe } from "@/lib/db";
import { Link, useRouter } from "@tanstack/react-router";
import { Box, Button, Flex, Heading, HStack, Input, InputGroup, Stack, Text } from "@chakra-ui/react";
import { RiSearch2Line, RiAddFill } from "react-icons/ri";

const styles = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
  gap: 20,
  width: "100%",
} as const;
export const Home = () => {
  const router = useRouter();
  const recipes = homeRoute
    .useLoaderData()

  const [items, setItems] = useState(recipes);

  useEffect(() => {
    setItems(recipes);
  }, [recipes]);

  async function handleDragEnd(event: any) {
    const updated = move(items, event);

    setItems(updated);

    const targetIndex = event.operation.target?.index;

    if (targetIndex == null) {
      return;
    }

    const moved = updated[targetIndex];

    const previous =
      targetIndex > 0
        ? updated[targetIndex - 1].customOrder
        : undefined;

    const next =
      targetIndex < updated.length - 1
        ? updated[targetIndex + 1].customOrder
        : undefined;

    await moveRecipe(
      moved.id,
      previous,
      next
    );

    await router.invalidate();
  }

  return (
    <Stack w={{
      base: "100%",
      md: "90%",
      lg: "85%",
    }} mx="auto" gap={8} px={4} py={6}>
      <Box>
        <Flex
          justify="space-between"
          align="center"
        >
          <Box>
            <Heading
              size="2xl"
              fontWeight="700"
              letterSpacing="-0.04em"
            >
              Cookbook
            </Heading>

            <Text
              mt={2}
              fontSize="lg"
              color="action/80"
            >
              Your personal recipe library
            </Text>
          </Box>
        </Flex>
      </Box>

      <Box bgColor={"accent"} w={"full"} h={"1px"} />

      <HStack
        w="full"
        justify="center"
        align="center"
        gap={3}
      >
        <InputGroup
          flex="1"
          maxW="sm"
          endElement={
            <Box
              border="1px solid"
              p={2}
              bg="accent/10"
              color="accent"
              borderRadius="full"
            >
              <RiSearch2Line size={14} />
            </Box>
          }
        >
          <Input
            placeholder="Search recipes..."
            border="1px solid"
            borderColor="accent"
            bg="background"
            borderRadius="full"
          />
        </InputGroup>
        <Link to="/add">
          <Button
            bg="accent"
            rounded="full"
            gap={2}
            _hover={{
              bg: "action"
            }}
          >
            <RiAddFill />
            New recipe
          </Button>
        </Link>
      </HStack>
      <DragDropProvider
        onDragEnd={handleDragEnd}
      >
        <div style={styles}>

          {items.map((recipe, index) => (
            <SortableRecipeCard key={recipe.id} recipe={recipe} index={index} />
          ))}
        </div>
      </DragDropProvider></Stack>
  )
}