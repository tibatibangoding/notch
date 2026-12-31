// @ts-check
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import { dirname, resolve } from "path";
import { fileURLToPath } from "url";
const __dirname = dirname(fileURLToPath(import.meta.url));
const BASE_PATH = "/notch";

/**
 * Redirect local dev/preview root `/` to `${BASE_PATH}/` without affecting static build output.
 * @returns {import("vite").Plugin}
 */
function redirectRootToBase() {
  /**
   * @param {import("http").IncomingMessage & { originalUrl?: string }} req
   * @param {import("http").ServerResponse} res
   * @param {() => void} next
   */
  const middleware = (req, res, next) => {
    const rawUrl = req.originalUrl ?? req.url ?? "";
    const queryIndex = rawUrl.indexOf("?");
    const pathname = queryIndex === -1 ? rawUrl : rawUrl.slice(0, queryIndex);
    if (pathname === "/") {
      const search = queryIndex === -1 ? "" : rawUrl.slice(queryIndex);
      res.statusCode = 302;
      res.setHeader("Location", `${BASE_PATH}/${search}`);
      res.end();
      return;
    }
    next();
  };

  return {
    name: "redirect-root-to-base",
    enforce: "post",
    configureServer(server) {
      return () => {
        server.middlewares.stack.unshift({ route: "", handle: middleware });
      };
    },
  };
}

export default defineConfig({
  site: "https://tibatibangoding.github.io",
  base: BASE_PATH,
  output: "static",
  trailingSlash: "ignore",
  i18n: {
    defaultLocale: "id",
    locales: ["id", "en"],
    routing: { prefixDefaultLocale: false },
  },
  vite: {
    resolve: { alias: { "@": resolve(__dirname, "src") } },
    plugins: [redirectRootToBase(), tailwindcss()],
  },
});
