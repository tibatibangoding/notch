// @ts-check
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import { dirname, resolve } from "path";
import { fileURLToPath } from "url";
const __dirname = dirname(fileURLToPath(import.meta.url));
export default defineConfig({
  site: "https://tibatibangoding.github.io",
  base: "/notch",
  output: "static",
  trailingSlash: "ignore",
  i18n: {
    defaultLocale: "id",
    locales: ["id", "en"],
    routing: { prefixDefaultLocale: false },
  },
  vite: {
    resolve: { alias: { "@": resolve(__dirname, "src") } },
    plugins: [tailwindcss()],
  },
});
