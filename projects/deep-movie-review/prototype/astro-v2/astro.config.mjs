import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://example.invalid",
  output: "static",
  trailingSlash: "always",
  build: { inlineStylesheets: "auto" },
  vite: {
    resolve: { alias: { "@": new URL("./src", import.meta.url).pathname } },
  },
});
