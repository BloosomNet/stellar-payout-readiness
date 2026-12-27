import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { checkStellarAddress } from "./stellar.js";

const root = fileURLToPath(new URL("../public/", import.meta.url));
const port = Number(process.env.PORT ?? 3000);
const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml"
};

function sendJson(response, status, body) {
  response.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(body));
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host}`);

  if (url.pathname === "/api/check") {
    try {
      const result = await checkStellarAddress(
        url.searchParams.get("address"),
        url.searchParams.get("network") ?? "mainnet"
      );
      sendJson(response, result.ok ? 200 : 400, result);
    } catch {
      sendJson(response, 502, {
        ok: false,
        error: "Tidak bisa menghubungi Horizon Stellar. Coba lagi nanti."
      });
    }
    return;
  }

  const requested = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
  const safePath = normalize(requested).replace(/^(\.\.[/\\])+/, "");
  try {
    const content = await readFile(join(root, safePath));
    response.writeHead(200, {
      "content-type": mimeTypes[extname(safePath)] ?? "application/octet-stream"
    });
    response.end(content);
  } catch {
    response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    response.end("Tidak ditemukan");
  }
});

server.listen(port, () => {
  console.log(`Stellar Payout Readiness ID berjalan di http://localhost:${port}`);
});
