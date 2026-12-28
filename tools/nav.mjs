// node nav.mjs <from path> <link href> <runs>   Hover 200 ms, click, time to the new page's content. Desktop, 2x CPU, 20 Mbps.
import { BASE, launch, open } from "./lib.mjs";
const [, , from, href, runs = "3"] = process.argv; const browser = await launch();
for (let i = 0; i < +runs; i++) { const { ctx, page, cdp } = await open(browser, "desktop");
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 40, downloadThroughput: 20e6 / 8, uploadThroughput: 5e6 / 8 }); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 2 });
  await page.goto(BASE + from); await page.waitForTimeout(6000); const l = page.locator(`nav a[href="${href}"]`).first(); const before = await page.locator("main").innerText();
  await l.hover(); await page.waitForTimeout(200); const t = Date.now(); await l.click(); await page.waitForURL((u) => u.pathname === href); const u = Date.now() - t;
  await page.waitForFunction((b) => { const m = document.querySelector("main"); return m && m.innerText !== b && m.innerText.length > 200 && !m.querySelector('output[aria-label="Loading waves"]'); }, before, { timeout: 15000 });
  console.log(`${from} -> ${href}: url ${u} ms, content ${Date.now() - t} ms`); await ctx.close(); }
await browser.close();
