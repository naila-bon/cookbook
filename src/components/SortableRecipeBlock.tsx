import { useRef, useState } from "react";
import {
    Box, HStack, Text,
    Image,
    IconButton
} from "@chakra-ui/react";
import { useSortable } from "@dnd-kit/react/sortable";
import type { RecipeBlock } from "../types/recipe";

import { FaGripVertical } from "react-icons/fa";

export const SortableRecipeBlock = ({
    block,
    id,
    index,
}: {
    block: RecipeBlock;
    id: string;
    index: number;
}) => {
    const [element, setElement] = useState<Element | null>(null);
    const handleRef = useRef<HTMLButtonElement | null>(null);
    const { isDragging } = useSortable({ id, index, element, handle: handleRef });

    return (
        <HStack
            ref={setElement as any}
            align="flex-start"
            gap={2}
            data-dragging={isDragging || undefined}
            _hover={{ "& .drag-handle": { opacity: 1 } }}
            opacity={isDragging ? 0.5 : 1}
            transition="opacity 0.15s"
        >
            <IconButton
                ref={handleRef}
                className="drag-handle"
                aria-label="Reorder block"
                variant="ghost"
                size="2xs"
                opacity={0}
                cursor="grab"
                flexShrink={0}
                css={{
                    touchAction: "none",
                    _icon: {
                        width: "3",
                        height: "3",
                        color: "blue.100",
                    },
                }}
                bg="transparent"
                _hover={{
                    bg: "transparent",
                }}
            >
                <FaGripVertical />
            </IconButton>

            <Box flex="1">
                {block.type === "text" && (
                    <Text whiteSpace="pre-wrap">{block.value}</Text>
                )}
                {block.type === "image" && (
                    <Image
                        src={block.url}
                        borderRadius="md"
                        maxH="400px"
                        objectFit="cover"
                        w="100%"
                    />
                )}
            </Box>
        </HStack>
    );
}