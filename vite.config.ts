import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),

    VitePWA({
      registerType: "autoUpdate",

      manifest: {
        name: "Cookbook",
        short_name: "Cookbook",
        description: "Personal recipe library",
        start_url: "/cookbook/",
        scope: "/cookbook/",
        display: "standalone",

        theme_color: "#1521A4",
        background_color: "#FAFAFA",

        icons: [
          {
            src: "/cookbook/icons/icon-192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "/cookbook/icons/icon-512.png",
            sizes: "512x512",
            type: "image/png",
          },
        ],
      },

      workbox: {
        globPatterns: [
          "**/*.{js,css,html,ico,png,svg,woff2}"
        ],
      },
    }),
  ],
  base: "/cookbook/",
  resolve: {
    tsconfigPaths: true,
  },
})

