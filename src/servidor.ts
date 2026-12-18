// Local HTTP server: page + JSON API, 127.0.0.1 only.
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { demo, design } from "./core.ts";
import { PAGE } from "./pagina.ts";

export const PORT = 14210;

export function handle(method: string, path: string, body = ""): { status: number; type: string; payload: string } {
  if (method === "GET" && path === "/") return { status: 200, type: "text/html; charset=utf-8", payload: PAGE };
  if (method === "GET" && path === "/api/health") {
    return { status: 200, type: "application/json", payload: JSON.stringify({ ok: true, agente: "ara1421", porta: PORT }) };
  }
  if (method === "GET" && path === "/api/demo") {
    return { status: 200, type: "application/json", payload: JSON.stringify(demo()) };
  }
  if (method === "POST" && path === "/api/design") {
    try {
      const data = JSON.parse(body || "{}");
      const items = Array.isArray(data.items) ? data.items : [data];
      return { status: 200, type: "application/json", payload: JSON.stringify(design(items, data.bus ?? {})) };
    } catch (err) {
      return { status: 400, type: "application/json", payload: JSON.stringify({ error: String((err as Error).message ?? err) }) };
    }
  }
  return { status: 404, type: "application/json", payload: '{"error":"not found"}' };
}

export function serve(port = PORT): void {
  const server = createServer((req: IncomingMessage, res: ServerResponse) => {
    let body = "";
    req.on("data", (chunk) => { body += chunk; });
    req.on("end", () => {
      const path = (req.url ?? "/").split("?")[0];
      const out = handle(req.method ?? "GET", path, body);
      res.writeHead(out.status, { "Content-Type": out.type });
      res.end(out.payload);
    });
  });
  server.listen(port, "127.0.0.1", () => {
    console.log(`ARA 1421 CubeSat Designer at http://127.0.0.1:${port}`);
  });
}
