import { type Editor } from "@tiptap/core";
import { HStack, IconButton, Box } from "@chakra-ui/react";
import {
    RiBold, RiItalic,
    RiH1, RiH2,
    RiListUnordered, RiListOrdered,
} from "react-icons/ri";
import { useState } from "react";
import { RiAlignLeft, RiAlignCenter, RiAlignRight, RiAlignJustify } from "react-icons/ri";

const COLORS = [
    { label: "Default", value: "" },
    { label: "Rouge", value: "#e53e3e" },
    { label: "Vert", value: "#38a169" },
    { label: "Bleu", value: "#3182ce" },
    { label: "Orange", value: "#dd6b20" },
    { label: "Violet", value: "#805ad5" },
];

export const EditorToolbar = ({ editor }: { editor: Editor }) => {
    const [colorOpen, setColorOpen] = useState(false);
    return (
        <HStack
            gap={0}
            mb={1}
            flexWrap="wrap"
            borderBottom="1px solid"
            borderColor="accent/20"
            pb={1}
            onMouseDown={(e) => e.preventDefault()}
        >
            <IconButton
                aria-label="Gras"
                size="2xs"
                variant={editor.isActive("bold") ? "subtle" : "ghost"}
                onClick={() => editor.chain().focus().toggleBold().run()}
                css={{ _icon: { width: "3.5", height: "3.5" } }}
            >
                <RiBold />
            </IconButton>

            <IconButton
                aria-label="Italique"
                size="2xs"
                variant={editor.isActive("italic") ? "subtle" : "ghost"}
                onClick={() => editor.chain().focus().toggleItalic().run()}
                css={{ _icon: { width: "3.5", height: "3.5" } }}
            >
                <RiItalic />
            </IconButton>

            <IconButton
                aria-label="Titre 1"
                size="2xs"
                variant={editor.isActive("heading", { level: 1 }) ? "subtle" : "ghost"}
                onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                css={{ _icon: { width: "3.5", height: "3.5" } }}
            >
                <RiH1 />
            </IconButton>

            <IconButton
                aria-label="Titre 2"
                size="2xs"
                variant={editor.isActive("heading", { level: 2 }) ? "subtle" : "ghost"}
                onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                css={{ _icon: { width: "3.5", height: "3.5" } }}
            >
                <RiH2 />
            </IconButton>

            <IconButton
                aria-label="Liste à puces"
                size="2xs"
                variant={editor.isActive("bulletList") ? "subtle" : "ghost"}
                onClick={() => editor.chain().focus().toggleBulletList().run()}
                css={{ _icon: { width: "3.5", height: "3.5" } }}
            >
                <RiListUnordered />
            </IconButton>

            <IconButton
                aria-label="Liste numérotée"
                size="2xs"
                variant={editor.isActive("orderedList") ? "subtle" : "ghost"}
                onClick={() => editor.chain().focus().toggleOrderedList().run()}
                css={{ _icon: { width: "3.5", height: "3.5" } }}
            >
                <RiListOrdered />
            </IconButton>

            <Box w="1px" h="4" bg="accent/20" mx={1} /> {/* séparateur */}

            <IconButton
                aria-label="Aligner à gauche"
                size="2xs"
                variant={editor.isActive({ textAlign: "left" }) ? "subtle" : "ghost"}
                onClick={() => editor.chain().focus().setTextAlign("left").run()}
                css={{ _icon: { width: "3.5", height: "3.5" } }}
            >
                <RiAlignLeft />
            </IconButton>

            <IconButton
                aria-label="Centrer"
                size="2xs"
                variant={editor.isActive({ textAlign: "center" }) ? "subtle" : "ghost"}
                onClick={() => editor.chain().focus().setTextAlign("center").run()}
                css={{ _icon: { width: "3.5", height: "3.5" } }}
            >
                <RiAlignCenter />
            </IconButton>

            <IconButton
                aria-label="Aligner à droite"
                size="2xs"
                variant={editor.isActive({ textAlign: "right" }) ? "subtle" : "ghost"}
                onClick={() => editor.chain().focus().setTextAlign("right").run()}
                css={{ _icon: { width: "3.5", height: "3.5" } }}
            >
                <RiAlignRight />
            </IconButton>

            <IconButton
                aria-label="Justifier"
                size="2xs"
                variant={editor.isActive({ textAlign: "justify" }) ? "subtle" : "ghost"}
                onClick={() => editor.chain().focus().setTextAlign("justify").run()}
                css={{ _icon: { width: "3.5", height: "3.5" } }}
            >
                <RiAlignJustify />
            </IconButton>

            <Box position="relative">
                <IconButton
                    aria-label="Couleur"
                    size="2xs"
                    variant="ghost"
                    onMouseDown={(e) => {
                        e.preventDefault();
                        setColorOpen((v) => !v);
                    }}
                    css={{ _icon: { width: "3.5", height: "3.5" } }}
                >
                    <Box
                        w="3"
                        h="3"
                        borderRadius="sm"
                        border="1px solid"
                        borderColor="gray.300"
                        bg={editor.getAttributes("textStyle").color ?? "currentColor"}
                    />
                </IconButton>

                {colorOpen && (
                    <Box
                        position="absolute"
                        top="100%"
                        left="0"
                        zIndex={100}
                        bg="white"
                        border="1px solid"
                        borderColor="gray.200"
                        borderRadius="md"
                        boxShadow="md"
                        p={1}
                        minW="36"
                    >
                        {COLORS.map((c) => (
                            <Box
                                key={c.value}
                                display="flex"
                                alignItems="center"
                                gap={2}
                                px={3}
                                py={1.5}
                                cursor="pointer"
                                borderRadius="sm"
                                _hover={{ bg: "gray.50" }}
                                onMouseDown={(e) => {
                                    e.preventDefault();
                                    c.value
                                        ? editor.chain().focus().setColor(c.value).run()
                                        : editor.chain().focus().unsetColor().run();
                                    setColorOpen(false);
                                }}
                            >
                                <Box
                                    w="3"
                                    h="3"
                                    borderRadius="sm"
                                    border="1px solid"
                                    borderColor="gray.200"
                                    bg={c.value || "gray.800"}
                                    flexShrink={0}
                                />
                                {c.label}
                            </Box>
                        ))}
                    </Box>
                )}
            </Box>
        </HStack>
    );
};