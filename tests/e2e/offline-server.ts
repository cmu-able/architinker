import { globSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { resolve } from "node:path";

// Two synthetic HTML releases share the real generated Workbox and application assets.
export async function startOfflineServer() {
  const root = resolve("apps/learner/node_modules/.cache/drivers-ed-preview");
  const files = new Map(
    globSync("**/*", { cwd: root })
      .filter((path) => statSync(resolve(root, path)).isFile())
      .map((path) => [path, readFileSync(resolve(root, path))]),
  );
  const html = files.get("index.html")?.toString();
  const worker = files.get("sw.js")?.toString();
  if (!html || !worker || !/url:"index.html",revision:"[^"]+"/.test(worker))
    throw new Error("Build the synthetic PWA before running update tests.");
  let upgraded = false;
  let failDownload = false;
  const server = createServer((request, response) => {
    const pathname = new URL(request.url ?? "/", "http://localhost").pathname;
    if (!pathname.startsWith("/course/")) {
      response.writeHead(404).end();
      return;
    }
    const path = pathname.slice("/course/".length) || "index.html";
    if (upgraded && failDownload && path === "index.html") {
      response.writeHead(503).end();
      return;
    }
    const content =
      upgraded && path === "index.html"
        ? Buffer.from(
            html.replace(
              "<head>",
              '<head><meta name="synthetic-release" content="two">',
            ),
          )
        : upgraded && path === "sw.js"
          ? Buffer.from(
              worker.replace(
                /url:"index.html",revision:"[^"]+"/,
                'url:"index.html",revision:"synthetic-release-two"',
              ),
            )
          : files.get(path);
    if (!content) {
      response.writeHead(404).end();
      return;
    }
    const type = path.endsWith(".js")
      ? "text/javascript"
      : path.endsWith(".html")
        ? "text/html"
        : path.endsWith(".css")
          ? "text/css"
          : path.endsWith(".svg")
            ? "image/svg+xml"
            : path.endsWith(".png")
              ? "image/png"
              : "application/manifest+json";
    response
      .writeHead(200, { "Content-Type": type, "Cache-Control": "no-store" })
      .end(content);
  });
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  if (!address || typeof address === "string")
    throw new Error("Missing fixture server address.");
  return {
    url: `http://127.0.0.1:${address.port}/course/`,
    upgrade(fail = false) {
      upgraded = true;
      failDownload = fail;
    },
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.closeAllConnections();
        server.close((error) => (error ? reject(error) : resolve()));
      }),
  };
}
