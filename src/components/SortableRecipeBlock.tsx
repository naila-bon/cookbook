import { useEffect, useRef, useState } from "react";
import {
  Box, HStack, Image, IconButton, Menu, Portal
} from "@chakra-ui/react";
import { useSortable } from "@dnd-kit/react/sortable";
import type { RecipeBlock } from "../types/recipe";
import { HiMiniBarsArrowDown, HiMiniBarsArrowUp } from "react-icons/hi2";
import { RiAddFill , RiDeleteBin6Line, RiDraggable, RiImageDownloadLine, RiImageUploadLine } from "react-icons/ri";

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
  const handleRef = useRef<HTMLButtonElement | null>(null);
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
      ref={setElement as any}
      position="relative"
      role="group"
      py={3}
      data-dragging={isDragging || undefined}
      opacity={isDragging ? 0.5 : 1}
      transition="opacity 0.15s"
      _hover={{ "& .block-controls": { opacity: 1 } }}
    >
      <HStack align="flex-start" position="relative">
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
                css={{ _icon: { width: "4", height: "4", color: "muted" } }}

              >
                <RiAddFill  />
              </IconButton>
            </Menu.Trigger>
            <Portal>
              <Menu.Positioner>
                <Menu.Content>
                  <Menu.Item value="add-text-above" onClick={() => onInsertAbove("text")}>
                    <HiMiniBarsArrowUp style={{ marginRight: 8 }} />
                    Add text above
                  </Menu.Item>

                  <Menu.Item value="add-text-below" onClick={() => onInsertBelow("text")}>
                    <HiMiniBarsArrowDown style={{ marginRight: 8 }} />
                    Add text below
                  </Menu.Item>
                  <Menu.Item value="add-image-above" onClick={() => onImageSelected("above")}>
                    <RiImageUploadLine style={{ marginRight: 8 }} />
                    Add image above
                  </Menu.Item>
                  <Menu.Item value="add-image-below" onClick={() => onImageSelected("below")}>
                    <RiImageDownloadLine style={{ marginRight: 8 }} />
                    Add image below
                  </Menu.Item>
                  <Menu.Separator />
                  <Menu.Item
                    value="delete"
                    onClick={onDelete}
                    color="red.500"
                    _hover={{ bg: "red.50" }}
                  >
                    <RiDeleteBin6Line style={{ marginRight: 8 }} />
                    Delete block
                  </Menu.Item>
                </Menu.Content>
              </Menu.Positioner>
            </Portal>
          </Menu.Root>

          <IconButton
            ref={handleRef}
            as="div"
            aria-label="Reorder block"
            cursor="grab"
            display="flex"
            alignItems="center"
            size="2xs"
            justifyContent="center"
            variant="ghost"
            css={{
              _icon: { width: "4", height: "4", color: "muted" }
            }}
          >
            <RiDraggable />
          </IconButton>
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