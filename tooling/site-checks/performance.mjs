import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { cpus, arch, platform } from "node:os";

export async function measure(browser, origin, directory) {
  const bytes = await readFile(directory + "/index.html");
  const html = bytes.toString("utf8");
  const inline = tag => [...html.matchAll(new RegExp("<" + tag + "(?:\\s[^>]*)?>[\\s\\S]*?</" + tag + ">", "gi"))]
    .reduce((sum, match) => sum + Buffer.byteLength(match[0]), 0);
  const runs = [];
  for (let i = 0; i < 3; i++) {
    const context = await browser.newContext({viewport:{width:390,height:844}, deviceScaleFactor:2, isMobile:true, hasTouch:true});
    try {
      const page = await context.newPage();
      const cdp = await context.newCDPSession(page);
      await cdp.send("Network.enable");
      await cdp.send("Network.setCacheDisabled",{cacheDisabled:true});
      await cdp.send("Network.emulateNetworkConditions",{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:93750});
      await cdp.send("Emulation.setCPUThrottlingRate",{rate:4});
      const requests = [];
      page.on("request",r => requests.push(r.url()));
      await page.addInitScript(() => {
        window.lab = {lcp:0,cls:0};
        let first = 0, last = 0, sum = 0;
        new PerformanceObserver(list => {
          for (const e of list.getEntries()) window.lab.lcp = e.startTime;
        }).observe({type:"largest-contentful-paint",buffered:true});
        new PerformanceObserver(list => {
          for (const e of list.getEntries()) {
            if (e.hadRecentInput) continue;
            if (e.startTime - last >= 1000 || e.startTime - first >= 5000 || !sum) { first = e.startTime; sum = 0; }
            last = e.startTime; sum += e.value; window.lab.cls = Math.max(window.lab.cls,sum);
          }
        }).observe({type:"layout-shift",buffered:true});
      });
      await page.goto(origin);
      await page.waitForFunction(() => window.lab.lcp > 0);
      await page.waitForTimeout(1200);
      const result = await page.evaluate(() => {
        const nav = performance.getEntriesByType("navigation")[0];
        return {...window.lab,transferBytes:nav.transferSize,bodyBytes:nav.encodedBodySize};
      });
      assert.deepEqual(requests,[origin + "/"]);
      assert.equal(result.bodyBytes,bytes.length);
      runs.push({...result,requests:requests.length});
    } finally { await context.close(); }
  }
  return {browser:browser.version(),playwright:"1.65.0",viewport:"390x844",dpr:2,cpuThrottle:4,
    cpuModel:cpus()[0]?.model,os:platform()+" "+arch(),latencyMs:150,downBytesPerSecond:200000,upBytesPerSecond:93750,
    cache:"cold, no compression",htmlBytes:bytes.length,inlineStyleElementBytes:inline("style"),inlineSvgElementBytes:inline("svg"),
    externalCssBytes:0,clientJsBytes:0,externalMediaBytes:0,runs,fieldCWV:"UNKNOWN"};
}
