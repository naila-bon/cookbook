import { SortableRecipeCard } from "@/components/SortableRecipeCard";
import { homeRoute } from "@/router";
import { useEffect, useState } from 'react';
import { DragDropProvider } from '@dnd-kit/react';
import { move } from '@dnd-kit/helpers';
import { moveRecipe } from "@/lib/db";
import { Link, useRouter } from "@tanstack/react-router";
import { Box, Button, Flex, Heading, HStack, Input, InputGroup, Stack, Text } from "@chakra-ui/react";
import { FaPlus } from "react-icons/fa";
import { FaSearch } from "react-icons/fa";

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
      lg: "80%",
    }} mx="auto" gap={8} px={4} py={6}>
      <Box>
        <Flex
          justify="space-between"
          align="center"
        >
          <Box>
            <Heading
              size="xl"
              color="blue.500"
              letterSpacing="-0.02em"
            >
              Cookbook
            </Heading>

            <Text
              mt={2}
              color="blue.500"
            >
              Your personal recipe library
            </Text>
          </Box>

          <Link to="/add">
            <Button
              bg="blue.500"
              color="porcelain.50"
              _hover={{
                bg: "blue.600",
              }}
            >
              <FaPlus />
              New recipe
            </Button>
          </Link>
        </Flex>
      </Box>

      <Box bgColor={"blue.500"} w={"full"} h={1} />

      <HStack minW={"full"} m={2} justify="center" align="center">
        <InputGroup flex="1" maxW={"sm"} endElement={
          <Box
            border="1px solid"
            p={2}
            bg="blue.500/10"
            color="blue.500"
            borderRadius="full"
          >
            <FaSearch size={14} />
          </Box>
        }>
          <Input placeholder="Search contacts"  border="1px solid"
          
            borderColor="blue.500"
            m={2}
            bg="porcelain.50"
            borderRadius="full"/>
        </InputGroup>
      </HStack>
      <DragDropProvider
        onDragEnd={handleDragEnd}
      >
        <div style={styles}>
          {items.map((recepi, index) => (
            <SortableRecipeCard key={recepi.id} recipe={recepi} index={index} />
          ))}
        </div>
      </DragDropProvider></Stack>
  )
}