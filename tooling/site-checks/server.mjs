import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// A loopback contract fixture. Map the original target to known files before any URL decoding.
export async function serve(directory, site) {
  const files = new Map(site.pages.map(p => [p.path, p.path.slice(1) + "index.html"]));
  if (!site.preview) files.set("/sitemap.xml", "sitemap.xml");
  const server = createServer(async (req, res) => {
    try {
      const path = req.url.split("?", 1)[0];
      const file = files.get(path);
      const bytes = await readFile(join(directory, file ?? "404.html"));
      res.writeHead(file ? 200 : 404, { "Content-Type": file?.endsWith(".xml")
        ? "application/xml" : "text/html; charset=utf-8", "Content-Length": bytes.length, "Cache-Control": "no-store" });
      res.end(bytes);
    } catch { res.writeHead(500).end(); }
  });
  await new Promise((resolve, reject) => server.once("error", reject).listen(0, "127.0.0.1", resolve));
  return { origin: "http://127.0.0.1:" + server.address().port, close: () => new Promise(resolve => { server.close(resolve); server.closeAllConnections(); }) };
}
