import { defineConfig } from "vitest/config";

// Logik-Tests sind rein (kein DOM) -> node-Umgebung, keine Plugins
// (vermeidet den Vite-Versions-Typkonflikt mit vite.config.ts).
export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
