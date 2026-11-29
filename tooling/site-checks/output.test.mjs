import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile, cp, symlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { fixture, model, review } from "./fixtures.mjs";
import { render } from "../../apps/site/src/build/render.mjs";
import { serve } from "./server.mjs";

async function temporary(run) {
  const dir = await mkdtemp(join(tmpdir(), "cidzo-contract-"));
  try { await run(dir); } finally { await rm(dir, {recursive:true, force:true}); }
}

test("two-page production and single-page production have reciprocal identities and a recovery page", async () => {
  await temporary(async dir => {
    const input = fixture();
    for (const n of [2,1]) {
      input.config.locales.length = n;
      input.content.length = n;
      const site = await model(input, "production");
      const out = join(dir, String(n));
      await render(site, out);
      const expected = site.pages.map(p => site.origin + p.path);
      for (const [i, page] of site.pages.entries()) {
        const html = await readFile(join(out, page.path.slice(1) + "index.html"), "utf8");
        assert.ok(html.includes("<title>" + page.title + "</title>"));
        assert.deepEqual([...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map(m => m[1]), [expected[i]]);
        assert.deepEqual([...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map(m => [m[1],m[2]]),
          site.pages.map((p,i) => [p.locale,expected[i]]));
      }
      const sitemap = await readFile(join(out,"sitemap.xml"),"utf8");
      assert.deepEqual([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]),expected);
      const recovery = await readFile(join(out,"404.html"),"utf8");
      assert.doesNotMatch(recovery, /rel="(?:alternate|canonical)"|og:url|site\.invalid/);
      const server = await serve(out,site);
      try {
        for (const path of ["/en","/en/","/fr","/FR/","/fr//","/%66r/","/fr/index.html","/de/","/index.html","/api/","/404.html"]) {
          const res = await fetch(server.origin + path, {redirect:"manual"});
          assert.equal(res.status,404,path);
          assert.equal(await res.text(),recovery);
        }
        if (n === 2) {
          const a = await fetch(server.origin + "/fr/?preview=1");
          const b = await fetch(server.origin + "/fr/");
          assert.equal(a.status,200); assert.equal(await a.text(),await b.text());
        }
      } finally { await server.close(); }
    }
  });
});

test("empty preview with approved origin escapes input and omits public identity and empty navigation", async () => {
  const d = fixture();
  for (const row of d.content) { row.contacts = []; row.services = []; }
  d.content[0].heading = '<em title="test">A & B</em>';
  d.content[0].description = 'A "quoted" description <sample>';
  const site = await model(d, "preview", review(d));
  await temporary(async dir => {
    await render(site,dir);
    for (const path of site.inventory) {
      const html = await readFile(join(dir,path),"utf8");
      assert.match(html, /<meta name="robots" content="noindex"/);
      assert.doesNotMatch(html,/site\.invalid|rel="(?:canonical|alternate|sitemap)"|og:url|href="#(?:contacts|services)"|id="(?:contacts|services)"/);
      assert.ok(html.includes(path.startsWith("fr/") ? site.pages[1].ui.preview : site.pages[0].ui.preview));
    }
    const html = await readFile(join(dir,"index.html"),"utf8");
    assert.doesNotMatch(html,/<em title="test">/);
    assert.match(html,/&lt;em/);
    assert.ok(!site.inventory.includes("sitemap.xml"));
  });
});

test("a rejected normal entrypoint keeps the verified output and discards staging on render failure", async () => {
  await temporary(async dir => {
    const app = resolve("apps/site");
    for (const path of ["src","build.mjs"]) await cp(join(app,path),join(dir,path),{recursive:true});
    await symlink(join(app,"node_modules"),join(dir,"node_modules"),"dir");
    await mkdir(join(dir,"dist"));
    await writeFile(join(dir,"dist","verified"),"previous");
    const run = mode => spawnSync(process.execPath,["build.mjs"],{cwd:dir,encoding:"utf8",env:{...process.env,CIDZO_BUILD_MODE:mode}});
    assert.equal(run("production").status,1);
    await writeFile(join(dir,"src/pages/extra.astro"),"<!doctype html><title>sample</title>");
    assert.equal(run("preview").status,1);
    await rm(join(dir,"src/pages/extra.astro"));
    await writeFile(join(dir,"src/pages/404.astro"),"---\nthrow new Error('render-test');\n---\n<p>Fixture</p>");
    const failedRender = run("preview");
    assert.equal(failedRender.status,1);
    assert.doesNotMatch(failedRender.stderr,/render-test/);
    await writeFile(join(dir,"src/content/preview.json"),'{"confidential-marker":9}');
    const last = run("preview");
    assert.equal(last.status,1);
    assert.equal(last.stderr.trim(),"input / unknown-field");
    assert.equal(await readFile(join(dir,"dist/verified"),"utf8"),"previous");
    assert.deepEqual((await readdir(dir)).filter(s => s.startsWith(".site-")),[]);
  });
});
