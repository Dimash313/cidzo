import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { chromium, firefox, webkit } from "playwright";
import axe from "axe-core";
import { serve } from "./server.mjs";
import { model, rtlFixture } from "./fixtures.mjs";
import { render } from "../../apps/site/src/build/render.mjs";
import { dictionaries } from "../../apps/site/src/content/dictionaries.ts";
import { validate } from "../../apps/site/src/build/contract.ts";
import { measure } from "./performance.mjs";

const directory = resolve("apps/site/dist");
const results = resolve("tooling/site-checks/results");
const widths = [320,360,390,768,1024,1280,1440,1920];
await mkdir(results,{recursive:true});
const temp = await mkdtemp(join(tmpdir(),"cidzo-browser-"));
const servers = [];
const thresholds = ["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"];
async function axeCheck(page, name) {
  await page.addScriptTag({content:axe.source});
  const report = await page.evaluate(tags => window.axe.run(document,{runOnly:{type:"tag",values:tags}}),thresholds);
  await writeFile(join(results,name + "-axe.json"),JSON.stringify(report,null,2));
  assert.deepEqual(report.violations.map(v => [v.id,v.nodes.map(n => n.target)]),[]);
}
async function reflow(page) {
  const bad = await page.evaluate(() => [...document.querySelectorAll("main,header,footer,h1,h2,h3,.row,p,a:not(.skip),svg.study")]
    .filter(e => {
      const r = e.getBoundingClientRect();
      return r.left < -1 || r.right > innerWidth + 1 || e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0;
    }).map(e => e.tagName));
  assert.deepEqual(bad,[]);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
}

// The pinned Linux WebKit launcher sets its own library search path. When the
// distro libraries are unpacked without root, start the same verified WPE
// binary with the launcher environment and the additional local library path.
function launch(engine) {
  const osRoot = process.env.CIDZO_TEST_OS_ROOT;
  if (engine !== webkit || !osRoot) return engine.launch();
  const wpe = join(dirname(webkit.executablePath()), "minibrowser-wpe");
  const systemLib = join(osRoot, "usr/lib/x86_64-linux-gnu");
  return webkit.launch({
    executablePath: join(wpe, "bin/MiniBrowser"),
    env: {
      ...process.env,
      WEBKIT_EXEC_PATH: join(wpe, "bin"),
      WEBKIT_INJECTED_BUNDLE_PATH: join(wpe, "lib"),
      WEBKIT_INSPECTOR_RESOURCES_PATH: join(wpe, "share"),
      WEBKIT_FORCE_COMPLEX_TEXT: "1",
      LD_LIBRARY_PATH: [join(wpe, "lib"), join(wpe, "sys/lib"), systemLib].join(":"),
    },
  });
}

async function matrix(engine, official, fixtures) {
  const name = engine.name();
  const browser = await launch(engine);
  try {
    const ctx = await browser.newContext({reducedMotion:"reduce", viewport:{width:1280,height:820}});
    const requests = [];
    await ctx.route("**/*", route => {
      const url = route.request().url();
      requests.push(url);
      if (![official,fixtures].includes(new URL(url).origin)) return route.abort();
      return route.continue();
    });
    const page = await ctx.newPage();
    const response = await page.goto(official);
    assert.equal(response.status(),200);
    assert.equal(await page.locator("h1").count(),1);
    assert.equal(await page.locator("h3").count(),3);
    assert.equal(await page.locator("main,header,footer").count(),3);
    assert.equal(await page.locator("a[aria-current=page]").count(),1);
    assert.equal(await page.locator('html[lang=ru][dir=ltr]').count(),1);
    assert.equal(await page.locator('meta[name=robots]').getAttribute("content"),"noindex");
    assert.equal(await page.locator("head [hreflang],link[rel=canonical],script,#contacts").count(),0);
    assert.equal(await page.locator(".wordmark").evaluate(e => getComputedStyle(e).transitionDuration),"0s");
    for (const width of widths) {
      await page.setViewportSize({width,height:840});
      await reflow(page);
      const columns = await page.locator(".hero").evaluate(e => getComputedStyle(e).gridTemplateColumns.split(" ").length);
      assert.equal(columns,width < 896 ? 1 : 2);
      if (name === "chromium") await page.screenshot({path:join(results,"preview-" + width + ".png"),fullPage:true});
    }
    await page.setViewportSize({width:844,height:390}); await reflow(page);
    await page.setViewportSize({width:390,height:844});
    if (name === "chromium") await axeCheck(page,"ru");
    const anchors = page.locator("a");
    const hrefs = await anchors.evaluateAll(links => links.map(a => a.getAttribute("href")));
    for (const href of hrefs.filter(s => s.startsWith("#"))) assert.equal(await page.locator(href).count(),1);
    // WebKit follows the native macOS-style link traversal setting (Alt+Tab).
    const nextLink = name === "webkit" ? "Alt+Tab" : "Tab";
    for (let i = 0; i < hrefs.length; i++) {
      await page.keyboard.press(nextLink);
      const focused = await page.evaluate(() => {
        const el = document.activeElement, r = el.getBoundingClientRect(), style = getComputedStyle(el);
        const top = document.elementFromPoint(r.x + r.width / 2,r.y + r.height / 2);
        return {href:el.getAttribute("href"),focus:style.outlineStyle,visible:el.contains(top),w:r.width,h:r.height};
      });
      assert.equal(focused.href,hrefs[i],name+" tab "+i);
      assert.notEqual(focused.focus,"none"); assert.ok(focused.visible);
      assert.ok(focused.w >= 24 && focused.h >= 24);
    }
    await page.goto(official);
    await page.keyboard.press(nextLink);
    await page.keyboard.press("Enter");
    assert.equal(await page.evaluate(() => document.activeElement.id),"main");
    await page.goto(fixtures + "/fr/?preview=1");
    assert.equal(await page.locator("html").getAttribute("lang"),"fr");
    assert.equal(await page.locator("#contacts a").getAttribute("href"),"mailto:Equipe+demo@example.invalid");
    await page.getByRole("link",{name:"العربية"}).click();
    assert.equal(await page.locator("html").getAttribute("dir"),"rtl");
    if (name === "chromium") { await axeCheck(page,"rtl"); await page.screenshot({path:join(results,"rtl.png"),fullPage:true}); }
    await reflow(page);
    await page.goto(fixtures + "/kk/");
    assert.equal(await page.locator("html").getAttribute("lang"),"kk");
    await page.setViewportSize({width:320,height:720});
    await page.addStyleTag({content:"html { font-size: 200% !important }"});
    await reflow(page);
    if (name === "chromium") await page.screenshot({path:join(results,"text-200.png"),fullPage:true});
    assert.ok(requests.every(url => [official,fixtures].includes(new URL(url).origin)));
    assert.ok(requests.every(url => ["/","/fr/","/ar/","/kk/"].includes(new URL(url).pathname)));
    await page.goto(fixtures);
    const website = page.locator("#contacts a");
    const approved = "https://example.invalid/contact";
    assert.equal(await website.getAttribute("href"),approved);
    let activations = 0;
    await page.route(approved, async route => {
      activations++;
      await route.fulfill({contentType:"text/plain",body:"Synthetic contact activation"});
    });
    assert.equal(activations,0);
    await website.click();
    assert.equal(activations,1);
    await ctx.close();

    const off = await browser.newContext({javaScriptEnabled:false,viewport:{width:320,height:720}});
    const noJS = await off.newPage();
    await noJS.goto(official);
    await noJS.locator('a[href="#services"]').click();
    assert.equal(new URL(noJS.url()).hash,"#services");
    await noJS.goto(fixtures); await noJS.getByRole("link",{name:"Français"}).click();
    assert.equal(new URL(noJS.url()).pathname,"/fr/");
    const missing = await noJS.goto(fixtures+"/FR/");
    assert.equal(missing.status(),404);
    await noJS.locator("main a").click();
    assert.equal(new URL(noJS.url()).pathname,"/");
    await off.close();
    if (name === "chromium") {
      const lab = await measure(browser,official,directory);
      await writeFile(join(results,"performance.json"),JSON.stringify(lab,null,2));
      console.log("LAB",JSON.stringify(lab));
    }
    console.log("BROWSER",name,browser.version(),"widths="+widths.join(","));
    return {engine:name,version:browser.version(),widths};
  } finally { await browser.close(); }
}

try {
  const official = await validate(await readFile("apps/site/src/content/preview.json"),"preview",dictionaries,{destinations:[]});
  const input = rtlFixture();
  input.config.locales.push({tag:"kk",direction:"ltr"});
  input.content.push({locale:"kk",title:"Сынақ үлгісі",description:"Сынақ беті",heading:"Цифрлық дизайн",
    introduction:"Ұзын сөздің сынағы. " + "Қазақшақұрылым".repeat(24),
    services:[{id:"web",title:"Сайт үлгісі",summary:"Мәтіннің орналасуын тексеру."}],contacts:[]});
  const synthetic = await model(input);
  await render(synthetic,temp);
  servers.push(await serve(directory,official));
  servers.push(await serve(temp,synthetic));
  const observed = [];
  const failures = [];
  for (const engine of [chromium,firefox,webkit]) {
    try { observed.push(await matrix(engine,servers[0].origin,servers[1].origin)); }
    catch (e) { failures.push(engine.name()); console.error(engine.name(),e); }
  }
  await writeFile(join(results,"browsers.json"),JSON.stringify({observed,failures},null,2));
  assert.deepEqual(failures,[]);
} finally {
  await Promise.all(servers.map(s => s.close()));
  await rm(temp,{recursive:true,force:true});
}
