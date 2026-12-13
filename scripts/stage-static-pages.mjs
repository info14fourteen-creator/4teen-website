import { copyFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

const manifest = JSON.parse(await readFile(".next/prerender-manifest.json", "utf8"));
const middleware = JSON.parse(await readFile(".next/server/middleware-manifest.json", "utf8"));
const assetPrefix = "/cdn-cgi/4teen-pages";
const assetRoot = ".open-next/assets";
const routes = {};

await rm(assetRoot + assetPrefix, { recursive: true, force: true });

// Middleware can personalize or redirect a page before rendering.
if (middleware.sortedMiddleware.length === 0) {
  await Promise.all(Object.entries(manifest.routes).map(async ([pathname, route]) => {
    if (route.initialRevalidateSeconds !== false ||
        (route.initialStatus && route.initialStatus !== 200) ||
        !route.dataRoute?.endsWith(".rsc") ||
        !/^\/(?:[a-zA-Z0-9-]+(?:\/[a-zA-Z0-9-]+)*)?$/.test(pathname)) return;

    const source = ".next/server/app" + route.dataRoute.replace(/\.rsc$/, ".html");
    const asset = pathname === "/" ? assetPrefix + "/root.html" : assetPrefix + "/routes" + pathname + ".html";
    const destination = assetRoot + asset;
    await mkdir(dirname(destination), { recursive: true });
    await copyFile(source, destination);
    routes[pathname] = asset;
  }));
}

await writeFile(".open-next/static-entry.js", `
export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from "./worker.js";

const pages = new Map(${JSON.stringify(Object.entries(routes).sort(([a], [b]) => a.localeCompare(b)))});

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const asset = pages.get(url.pathname);
    const acceptsHtml = request.headers.get("accept")?.includes("text/html");
    if (asset && acceptsHtml && (request.method === "GET" || request.method === "HEAD") &&
        !url.searchParams.has("_rsc") && !request.headers.has("rsc") &&
        !request.headers.has("next-router-prefetch") &&
        !request.headers.has("next-router-segment-prefetch") &&
        !request.headers.has("next-router-state-tree")) {
      url.pathname = asset;
      url.search = "";
      const response = await env.ASSETS.fetch(new Request(url, { method: request.method }));
      if (response.status === 200) {
        const headers = new Headers(response.headers);
        headers.set("Cache-Control", "public, max-age=0, must-revalidate");
        headers.set("Vary", "Accept, RSC, Next-Router-State-Tree, Next-Router-Prefetch, Next-Router-Segment-Prefetch");
        headers.set("X-4TEEN-Prerendered", "1");
        return new Response(response.body, { headers });
      }
      await response.body?.cancel();
    }
    const { default: nextWorker } = await import("./worker.js");
    return nextWorker.fetch(request, env, ctx);
  },
};
`);
process.stdout.write(`Staged ${Object.keys(routes).length} permanent prerendered HTML routes.\n`);
