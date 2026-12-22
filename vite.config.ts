import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

// Static SPA, local-first (siehe docs/adr/ADR-001/002). base relativ -> einfaches Hosting.
// PWA: installierbar + offline (App-Shell + gebündelter Fragenkatalog werden precached).
export default defineConfig({
  base: "./",
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg", "pwa-icon.svg"],
      workbox: {
        // App-Shell inkl. gebündeltem Fragenkatalog (in der JS-Bundle) precachen.
        globPatterns: ["**/*.{js,css,html,svg,woff2}"],
        navigateFallback: "index.html",
        cleanupOutdatedCaches: true,
      },
      manifest: {
        name: "Hundeführerschein-Trainer Niedersachsen",
        short_name: "Hundeführerschein",
        description:
          "Private Lern-App für die theoretische Sachkundeprüfung (Hundeführerschein) Niedersachsen.",
        lang: "de",
        start_url: "./",
        scope: "./",
        display: "standalone",
        background_color: "#f9fafb",
        theme_color: "#0284c7",
        icons: [
          { src: "pwa-icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any maskable" },
        ],
      },
    }),
  ],
});
