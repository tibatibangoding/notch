import { existsSync, readFileSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { resolve } from "node:path";
import { preview, type Plugin } from "vite";

const BASE_PATH = "/notch";
const OUT_DIR = resolve("dist");

function parseArg(flag: string): string | undefined {
  const index = process.argv.indexOf(flag);
  if (index === -1) return undefined;
  return process.argv[index + 1];
}

function redirectRootToBase(): Plugin {
  const middleware = (
    req: IncomingMessage & { originalUrl?: string },
    res: ServerResponse,
    next: () => void,
  ) => {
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
    name: "preview-redirect-root-to-base",
    configurePreviewServer(server) {
      return () => {
        server.middlewares.stack.unshift({ route: "", handle: middleware });
        const notFoundPath = resolve(OUT_DIR, "404.html");
        if (existsSync(notFoundPath)) {
          for (const entry of server.middlewares.stack) {
            if (
              typeof entry.handle === "function" &&
              entry.handle.name === "vite404Middleware"
            ) {
              entry.handle = (_req: IncomingMessage, res: ServerResponse) => {
                res.statusCode = 404;
                res.setHeader("Content-Type", "text/html; charset=utf-8");
                res.end(readFileSync(notFoundPath));
              };
            }
          }
        }
      };
    },
  };
}

const portArg = parseArg("--port");
const hostArg = parseArg("--host");
const port = portArg ? Number(portArg) : 4321;

const server = await preview({
  configFile: false,
  base: BASE_PATH,
  appType: "mpa",
  build: { outDir: OUT_DIR },
  preview: {
    port: Number.isFinite(port) ? port : 4321,
    host: hostArg ?? "localhost",
  },
  plugins: [redirectRootToBase()],
});

server.printUrls();
