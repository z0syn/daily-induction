/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Relative base so the built app works from any static host or subfolder (e.g. GitHub Pages).
  base: "./",
  server: { port: 5173 },
  // The Anthropic SDK chunk (~530 kB) is lazy-loaded only when AI summaries are on.
  build: { chunkSizeWarningLimit: 600 },
  test: {
    environment: "node",
  },
});
