import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

export default defineConfig({
  base: "/",
  build: {
    // Calcite's theme tokens require native light-dark() inside custom properties.
    cssTarget: ["chrome123", "edge123", "firefox120", "safari17.5"],
  },
  plugins: [
    vue({
      template: {
        compilerOptions: {
          isCustomElement: (tag) => tag.startsWith("arcgis-") || tag.startsWith("calcite-"),
        },
      },
    }),
  ],
});
