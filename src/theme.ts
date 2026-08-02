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
          100: { value: "#FFF9F2" },
          150: { value: "#F3EFE5" },
          200: { value: "#E7DFD0" },
        },

        blue: {
          50: { value: "#EEF3F8" },
          100: { value: "#D9E3EF" },
          400: { value: "#324877" },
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
          value: "{colors.chinaBlue.900}",
        },

        surface: {
          value: "{colors.porcelain.100}",
        },

        accent: {
          value: "{colors.chinaBlue.500}",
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
      bg: "porcelain.100",
      color: "blue.600",
    },
  },
});

const theme = createSystem(defaultConfig, config);

export default theme;