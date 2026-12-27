import { mkdir, readFile, writeFile } from "node:fs/promises";

const assetFiles = {
  "/": ["public/index.html", "text/html; charset=utf-8"],
  "/index.html": ["public/index.html", "text/html; charset=utf-8"],
  "/styles.css": ["public/styles.css", "text/css; charset=utf-8"],
  "/app.js": ["public/app.js", "text/javascript; charset=utf-8"],
  "/logo.svg": ["public/logo.svg", "image/svg+xml"],
  "/favicon.svg": ["public/favicon.svg", "image/svg+xml"]
};

const assets = {};
for (const [route, [file, contentType]] of Object.entries(assetFiles)) {
  assets[route] = { contentType, body: await readFile(file, "utf8") };
}

const stellarLogic = (await readFile("src/stellar.js", "utf8"))
  .replaceAll("export const ", "const ")
  .replaceAll("export function ", "function ")
  .replaceAll("export async function ", "async function ");

const worker = `${stellarLogic}

const ASSETS = ${JSON.stringify(assets)};

function jsonResponse(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff"
    }
  });
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/api/check") {
      try {
        const result = await checkStellarAddress(
          url.searchParams.get("address"),
          url.searchParams.get("network") ?? "mainnet"
        );
        return jsonResponse(result.ok ? 200 : 400, result);
      } catch {
        return jsonResponse(502, {
          ok: false,
          error: "Could not reach Stellar Horizon. Please try again later."
        });
      }
    }

    const asset = ASSETS[url.pathname];
    if (!asset) {
      return new Response("Not found", {
        status: 404,
        headers: { "content-type": "text/plain; charset=utf-8" }
      });
    }
    return new Response(asset.body, {
      headers: {
        "content-type": asset.contentType,
        "cache-control": url.pathname === "/" ? "no-cache" : "public, max-age=3600",
        "x-content-type-options": "nosniff",
        "referrer-policy": "strict-origin-when-cross-origin"
      }
    });
  }
};
`;

await mkdir("dist", { recursive: true });
await writeFile("dist/worker.js", worker);
console.log("Built dist/worker.js");
