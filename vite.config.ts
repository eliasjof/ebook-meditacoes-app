import { defineConfig, type Plugin } from "vite";
import vue from "@vitejs/plugin-vue";
import { VitePWA } from "vite-plugin-pwa";
import { vaticanNewsApiHandler } from "./server/vaticanNews.mjs";

function vaticanNewsDevApi(): Plugin {
  return {
    name: "vatican-news-dev-api",
    configureServer(server) {
      server.middlewares.use("/api/palavra-do-dia", (req, res) => {
        void vaticanNewsApiHandler(req, res);
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use("/api/palavra-do-dia", (req, res) => {
        void vaticanNewsApiHandler(req, res);
      });
    }
  };
}

export default defineConfig({
  base: "/",
  plugins: [
    vaticanNewsDevApi(),
    vue(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: [
        "favicon.svg",
        "favicon.png",
        "apple-touch-icon.png",
        "icons/*.png",
        "images/*.webp"
      ],
      manifest: {
        name: "CMV Meditações",
        short_name: "CMV Meditações",
        description:
          "Meditações diárias do Advento e do Natal 2026 e a Palavra do dia do Vatican News, com leitura, áudio, diário e progresso. Um aplicativo católico de oração da Comunidade Missionária de Villaregia.",
        lang: "pt-BR",
        dir: "ltr",
        start_url: "/",
        scope: "/",
        display: "standalone",
        display_override: ["standalone", "minimal-ui"],
        orientation: "portrait",
        theme_color: "#0b1b3a",
        background_color: "#071226",
        categories: ["lifestyle", "books", "education"],
        icons: [
          {
            src: "icons/icon-192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any"
          },
          {
            src: "icons/icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any"
          },
          {
            src: "icons/icon-maskable-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable"
          }
        ],
        shortcuts: [
          {
            name: "Meditação de hoje",
            short_name: "Hoje",
            url: "/",
            icons: [{ src: "icons/icon-192.png", sizes: "192x192" }]
          },
          {
            name: "O caminho de oração",
            short_name: "Caminho",
            url: "/caminho",
            icons: [{ src: "icons/icon-192.png", sizes: "192x192" }]
          },
          {
            name: "Meu progresso",
            short_name: "Progresso",
            url: "/progresso",
            icons: [{ src: "icons/icon-192.png", sizes: "192x192" }]
          }
        ]
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,webp,woff2}"],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        navigateFallback: "/index.html"
      },
      devOptions: {
        enabled: false
      }
    })
  ],
  server: {
    host: true,
    port: 5173
  }
});
