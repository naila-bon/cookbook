import { useEffect, useRef, useState } from "react";
import {
  Box, HStack, Image, IconButton, Menu, Portal
} from "@chakra-ui/react";
import { useSortable } from "@dnd-kit/react/sortable";
import type { RecipeBlock } from "../types/recipe";
import { HiMiniBarsArrowDown, HiMiniBarsArrowUp } from "react-icons/hi2";
import { RiAddFill, RiDeleteBin6Line, RiDraggable, RiImageDownloadLine, RiImageUploadLine } from "react-icons/ri";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Color } from "@tiptap/extension-color";
import { TextStyle } from "@tiptap/extension-text-style";
import { EditorToolbar } from "./EditorToolbar";
import TextAlign from "@tiptap/extension-text-align";
import { RecipeImageBlock } from "./RecipeImageBlock";
import type { ImageBlock as ImageBlockType } from "@/types/recipe";

export const SortableRecipeBlock = ({
  block,
  id,
  index,
  onChangeText,
  onInsertAbove,
  onInsertBelow,
  onDelete,
  onImageSelected,
  onChangeImage
}: {
  block: RecipeBlock;
  id: string;
  index: number;
  onChangeText: (blockId: string, newText: string) => void;
  onInsertAbove: (type: "text" | "image") => void;
  onInsertBelow: (type: "text" | "image") => void;
  onDelete: () => void;
  onImageSelected: (position: "above" | "below") => void;
  onChangeImage: (blockId: string, patch: Partial<ImageBlockType>) => void;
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
      el.innerText = block.value;
    }
  }, [block.type === "text" ? block.value : null]);

  const [isFocused, setIsFocused] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit,
      TextStyle,
      Color,
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
    ],
    content: block.type === "text" ? block.value : "",
    onUpdate({ editor }) {
      // On sauvegarde le HTML
      onChangeText(block.id, editor.getHTML());
    },
    onFocus() {
      setIsFocused(true);
    },
    onBlur() {
      setIsFocused(false);
    },
    editorProps: {
      attributes: {
      },
    },
  });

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
                <RiAddFill />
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
            <Box>
              {isFocused && editor && <EditorToolbar editor={editor} />}

              <EditorContent editor={editor} />
            </Box>

          )}
          {block.type === "image" && (
            <RecipeImageBlock
              block={block}
              onChange={(patch) => {
                onChangeImage(block.id, patch);
              }}
            />
          )}
        </Box>
      </HStack>
    </Box>
  );
};