import { Box, Image, HStack, IconButton } from "@chakra-ui/react";
import type { ImageBlock as ImageBlockType } from "@/types/recipe";
import {
    RiAlignLeft, RiAlignCenter, RiAlignRight,
    RiZoomInLine, RiZoomOutLine,
    RiCropLine,
} from "react-icons/ri";
import { useState } from "react";

const SIZES = ["small", "medium", "full"] as const;
const SIZE_MAP = { small: "40%", medium: "70%", full: "100%" };

type Props = {
    block: ImageBlockType;
    onChange: (patch: Partial<ImageBlockType>) => void;
};

export const RecipeImageBlock = ({ block, onChange }: Props) => {
    const size = block.size ?? "full";
    const align = block.align ?? "left";
    const fit = block.fit ?? "contain";
    const [isHovered, setIsHovered] = useState(false);
    const alignMap = {
        left: "flex-start",
        center: "center",
        right: "flex-end",
    };

    const cycleSize = (direction: "up" | "down") => {
        const idx = SIZES.indexOf(size);
        const next = direction === "up"
            ? SIZES[Math.min(idx + 1, SIZES.length - 1)]
            : SIZES[Math.max(idx - 1, 0)];
        onChange({ size: next });
    };

    return (
        <Box
            display="flex"
            flexDirection="column"
            alignItems={alignMap[align]}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <HStack
                mb={1}
                opacity={isHovered ? 1 : 0}
                transition="opacity 0.15s"
                gap={0}
            >
                <IconButton
                    aria-label="Aligner à gauche"
                    size="2xs"
                    variant={align === "left" ? "subtle" : "ghost"}
                    onClick={() => onChange({ align: "left" })}
                    css={{ _icon: { width: "3.5", height: "3.5" } }}
                >
                    <RiAlignLeft />
                </IconButton>
                <IconButton
                    aria-label="Centrer"
                    size="2xs"
                    variant={align === "center" ? "subtle" : "ghost"}
                    onClick={() => onChange({ align: "center" })}
                    css={{ _icon: { width: "3.5", height: "3.5" } }}
                >
                    <RiAlignCenter />
                </IconButton>
                <IconButton
                    aria-label="Aligner à droite"
                    size="2xs"
                    variant={align === "right" ? "subtle" : "ghost"}
                    onClick={() => onChange({ align: "right" })}
                    css={{ _icon: { width: "3.5", height: "3.5" } }}
                >
                    <RiAlignRight />
                </IconButton>

                <Box w="1px" h="4" bg="gray.200" mx={1} />

                <IconButton
                    aria-label="Réduire"
                    size="2xs"
                    variant="ghost"
                    disabled={size === "small"}
                    onClick={() => cycleSize("down")}
                    css={{ _icon: { width: "3.5", height: "3.5" } }}
                >
                    <RiZoomOutLine />
                </IconButton>
                <IconButton
                    aria-label="Agrandir"
                    size="2xs"
                    variant="ghost"
                    disabled={size === "full"}
                    onClick={() => cycleSize("up")}
                    css={{ _icon: { width: "3.5", height: "3.5" } }}
                >
                    <RiZoomInLine />
                </IconButton>

                <Box w="1px" h="4" bg="gray.200" mx={1} />

                <IconButton
                    aria-label={fit === "contain" ? "Passer en crop" : "Voir entière"}
                    size="2xs"
                    variant={fit === "cover" ? "subtle" : "ghost"}
                    onClick={() => onChange({ fit: fit === "contain" ? "cover" : "contain" })}
                    css={{ _icon: { width: "3.5", height: "3.5" } }}
                >
                    <RiCropLine />
                </IconButton>
            </HStack>

            <Box
                w={SIZE_MAP[size]}
                overflow="hidden"
                borderRadius="md"
                maxH={fit === "cover" ? "300px" : undefined}
            >
                <Image
                    src={block.url}
                    w="100%"
                    h={fit === "cover" ? "300px" : undefined}
                    objectFit={fit}
                    display="block"
                />
            </Box>
        </Box>
    );
};