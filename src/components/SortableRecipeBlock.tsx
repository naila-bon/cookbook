import { useEffect, useRef, useState } from "react";
import {
  Box, HStack, Image, IconButton, Menu, Portal
} from "@chakra-ui/react";
import { useSortable } from "@dnd-kit/react/sortable";
import type { RecipeBlock } from "../types/recipe";

import {
  FaGripVertical, FaTrash,
  FaArrowUp, FaArrowDown, FaEllipsisV,
} from "react-icons/fa";


export const SortableRecipeBlock = ({
  block,
  id,
  index,
  onChangeText,
  onInsertAbove,
  onInsertBelow,
  onDelete,
  onImageSelected,
}: {
  block: RecipeBlock;
  id: string;
  index: number;
  onChangeText: (blockId: string, newText: string) => void;
  onInsertAbove: (type: "text" | "image") => void;
  onInsertBelow: (type: "text" | "image") => void;
  onDelete: () => void;
  onImageSelected: (position: "above" | "below") => void;
}) => {
  const [element, setElement] = useState<Element | null>(null);
  const handleRef = useRef<HTMLDivElement | null>(null);
  const editableRef = useRef<HTMLDivElement | null>(null);
  const { isDragging } = useSortable({ id, index, element, handle: handleRef });

  const isEditingLocally = useRef(false);

  useEffect(() => {
    if (block.type !== "text") return;
    const el = editableRef.current;
    if (!el) return;

    if (!isEditingLocally.current && el.textContent !== block.value) {
      el.textContent = block.value;
    }
  }, [block.type === "text" ? block.value : null]);

  const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
    isEditingLocally.current = true;
    const text = e.currentTarget.textContent ?? "";
    onChangeText(block.id, text);
  };

  const handleBlur = () => {
    isEditingLocally.current = false;
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    const text = e.clipboardData.getData("text/plain");
    document.execCommand("insertText", false, text);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Backspace") return;
    const el = editableRef.current;
    const isEmpty = !el || el.textContent === "";
    if (isEmpty) {
      e.preventDefault();
      onDelete();
    }
  };

  return (
    <Box
      position="relative"
      role="group"
      py={3}
      _hover={{ "& .insert-zone": { opacity: 1 } }}
    >

      <HStack
        ref={setElement as any}
        align="flex-start"
        data-dragging={isDragging || undefined}
        _hover={{ "& .block-controls": { opacity: 1 } }}
        opacity={isDragging ? 0.5 : 1}
        transition="opacity 0.15s"
        position="relative"
      >
        <HStack
          className="block-controls"
          position="absolute"
          insetStart="-12"
          top="0"
          opacity={0}
          transition="opacity 0.15s"
          gap="0"
        >
          <Menu.Root positioning={{ placement: "left-start" }}>
            <Menu.Trigger asChild>
              <IconButton
                aria-label="Block options"
                variant="ghost"
                size="2xs"
                flexShrink={0}
                css={{ _icon: { width: "3", height: "3", color: "blue.400" } }}
                bg="transparent"
                _hover={{ bg: "gray.100" }}
              >
                <FaEllipsisV />
              </IconButton>
            </Menu.Trigger>
            <Portal>
              <Menu.Positioner>
                <Menu.Content>
                  <Menu.Item value="add-text-above" onClick={() => onInsertAbove("text")}>
                    <FaArrowUp style={{ marginRight: 8 }} />
                    Ajouter texte au-dessus
                  </Menu.Item>
                  <Menu.Item value="add-image-above" onClick={() => onImageSelected("above")}>
                    <FaArrowUp style={{ marginRight: 8 }} />
                    Ajouter image au-dessus
                  </Menu.Item>
                  <Menu.Item value="add-text-below" onClick={() => onInsertBelow("text")}>
                    <FaArrowDown style={{ marginRight: 8 }} />
                    Ajouter texte en dessous
                  </Menu.Item>
                  <Menu.Item value="add-image-below" onClick={() => onImageSelected("below")}>
                    <FaArrowDown style={{ marginRight: 8 }} />
                    Ajouter image en dessous
                  </Menu.Item>
                  <Menu.Separator />
                  <Menu.Item
                    value="delete"
                    onClick={onDelete}
                    color="red.500"
                    _hover={{ bg: "red.50" }}
                  >
                    <FaTrash style={{ marginRight: 8 }} />
                    Supprimer
                  </Menu.Item>
                </Menu.Content>
              </Menu.Positioner>
            </Portal>
          </Menu.Root>

          <Box
            ref={handleRef}
            as="div"
            role="button"
            aria-label="Reorder block"
            cursor="grab"
            display="flex"
            alignItems="center"
            justifyContent="center"
            w="6"
            h="6"
            borderRadius="sm"
            css={{
              touchAction: "none",
              "& svg": { width: "12px", height: "12px", color: "var(--chakra-colors-blue-400)" },
            }}
            _hover={{ bg: "gray.100" }}
          >
            <FaGripVertical />
          </Box>
        </HStack>

        <Box flex="1">
          {block.type === "text" && (
            <Box
              ref={editableRef}
              contentEditable
              suppressContentEditableWarning
              onInput={handleInput}
              onBlur={handleBlur}
              onPaste={handlePaste}
              onKeyDown={handleKeyDown}
              outline="none"
              whiteSpace="pre-wrap"
              wordBreak="break-word"
              minH="1.5em"
              fontSize="md"
              lineHeight="1.6"
              css={{
                "&:empty::before": {
                  content: '"Instructions"',
                  color: "gray.400",
                },
              }}
            />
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
    </Box>
  );
};