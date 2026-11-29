import { mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "astro";
import { reject } from "./json.ts";

const root = fileURLToPath(new URL("../../", import.meta.url));

// The build adapter accepts only the validated public projection. Review records stay in Node.
export async function render(site, outDir) {
  const routes = await readdir(join(root, "src/pages"), { withFileTypes: true });
  const planned = new Set(["404.astro", "[...locale].astro"]);
  if (routes.length !== planned.size || routes.some(r => !r.isFile() || !planned.has(r.name))) {
    reject("routes", "unplanned-source");
  }
  const cacheDir = await mkdtemp(join(root, ".astro-cache-"));
  try {
    await build({
      root, outDir, cacheDir, publicDir: join(cacheDir, "empty-public"), configFile: false, output: "static", logLevel: "silent",
      build: { format: "directory", inlineStylesheets: "always" }, devToolbar: { enabled: false },
      vite: { plugins: [{
        name: "validated-site",
        resolveId(id) { if (id === "virtual:cidzo-site") return "\0virtual:cidzo-site"; },
        load(id) {
          if (id === "\0virtual:cidzo-site") return "export default " + JSON.stringify(site);
        },
      }] },
    });
    if (!site.preview) {
      const urls = site.pages.map(p => "<url><loc>" + site.origin.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;") + p.path + "</loc></url>");
      await writeFile(join(outDir, "sitemap.xml"), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + urls.join("") + "</urlset>\n");
    }
    const emitted = [];
    async function walk(dir, prefix) {
      for (const e of await readdir(dir, { withFileTypes: true })) {
        const path = prefix + e.name;
        if (e.isDirectory()) await walk(join(dir, e.name), path + "/");
        else if (e.isFile()) emitted.push(path);
        else reject("output", "file-type");
      }
    }
    await walk(outDir, "");
    if (emitted.sort().join("\n") !== [...site.inventory].sort().join("\n")) reject("output", "inventory");
    for (const path of emitted.filter(p => p.endsWith(".html"))) {
      const html = await readFile(join(outDir, path), "utf8");
      if (/<script\b/i.test(html)) reject("output", "script");
      if (site.preview && (!/<meta name="robots" content="noindex"\s*\/?>/.test(html) ||
          /<link\b[^>]*\brel="(?:canonical|alternate|sitemap)"|<meta\b[^>]*\bproperty="og:url"/i.test(html))) reject("output", "preview-identity");
    }
  } finally {
    await rm(cacheDir, { recursive: true, force: true });
  }
}
