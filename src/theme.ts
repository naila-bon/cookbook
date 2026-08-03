import {
  createSystem,
  defaultConfig,
  defineConfig,
} from "@chakra-ui/react";

const config = defineConfig({
  theme: {
    tokens: {
      fonts: {
        heading: {
          value: '"Koh Santepheap", serif',
        },
        body: {
          value: "Inter, sans-serif",
        },
      },

      colors: {
        porcelain: {
          50: { value: "#fafafa" },
          150: { value: "#F5F5F2" },
          200: { value: "#E8E8E3" },
        },

        blue: {
          50: { value: "#EEF3F8" },
          100: { value: "#D9E3EF" },
          400: { value: "#42577A" },
          500: { value: "#1521A4" },
          600: { value: "#162C49" },
          900: { value: "#0B1828" },
        },

      },
    },

    semanticTokens: {
      colors: {
        background: {
          value: "{colors.porcelain.50}",
        },

        foreground: {
          value: "{colors.blue.900}",
        },

        surface: {
          value: "{colors.porcelain.50}",
        },

        surfaceMuted: {
          value: "{colors.porcelain.150}",
        },

        subtle: {
          value: "{colors.porcelain.200}",
        },

        accent: {
          value: "{colors.blue.500}",
        },

        action: {
          value: "{colors.blue.600}",
        },

        muted: {
          value: "{colors.blue.400}",
        },
      },
    },

    recipes: {
      button: {
        base: {
          borderRadius: "lg",
          fontWeight: "600",
        },
      },
    },
  },

  globalCss: {
    body: {
      bg: "background",
      color: "foreground",
    },
  },
});

const theme = createSystem(defaultConfig, config);

export default theme;