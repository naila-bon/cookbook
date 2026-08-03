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
          50: { value: "#FAF8F3" },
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

        pastel: {
          blue: {
            100: { value: "#DCEAF7" },
            700: { value: "#355C7D" },
          },

          sage: {
            100: { value: "#DDE8D5" },
            700: { value: "#48634A" },
          },

          mint: {
            100: { value: "#D9EFE8" },
            700: { value: "#2F6B5A" },
          },

          peach: {
            100: { value: "#F7DDD0" },
            700: { value: "#A85D3A" },
          },

          sand: {
            100: { value: "#EEE4D1" },
            700: { value: "#756044" },
          },

          lavender: {
            100: { value: "#E8E0F2" },
            700: { value: "#65527A" },
          },

          rose: {
            100: { value: "#F2DEE5" },
            700: { value: "#8A4F62" },
          },

          lemon: {
            100: { value: "#F5EBCB" },
            700: { value: "#85712B" },
          },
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
      bg: "porcelain.50",
      color: "blue.900",
    },
  },
});

const theme = createSystem(defaultConfig, config);

export default theme;