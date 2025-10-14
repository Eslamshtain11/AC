import path from "path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Configure base path for GitHub Pages deployment
  // When deploying to GitHub Pages under a subdirectory (e.g. https://username.github.io/AC/),
  // the base must include the repository name with leading and trailing slashes. Using './' here
  // causes the built site to load modules from the root, which results in a blank page on GitHub Pages.
  base: "/AC/",
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.ts?(x)"],
  },
});
