// node film.mjs <mobile|desktop> <path> <out prefix> <ms...>   Saves what was on screen at each time, and names the layout jumps.
import fs from "node:fs"; import { BASE, launch, open } from "./lib.mjs";
const [, , mode, p, out, ...times] = process.argv; const browser = await launch(); const { page, cdp } = await open(browser, mode);
await page.addInitScript(() => { window.__s = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => __s.push([e.startTime | 0, +e.value.toFixed(3), e.sources.slice(0, 4).map((s) => `${s.node?.nodeName}.${String(s.node?.className ?? "").slice(0, 60)} y${s.previousRect.y | 0}h${s.previousRect.height | 0} -> y${s.currentRect.y | 0}h${s.currentRect.height | 0}`)]))).observe({ type: "layout-shift", buffered: true }); });
const F = []; const t0 = Date.now(); cdp.on("Page.screencastFrame", (e) => { F.push([Date.now() - t0, e.data]); cdp.send("Page.screencastFrameAck", { sessionId: e.sessionId }); });
await cdp.send("Page.startScreencast", { format: "jpeg", quality: 60, maxWidth: 420, maxHeight: 900 });
await page.goto(BASE + p, { waitUntil: "commit" }); await page.waitForTimeout(Math.max(...times.map(Number)) + 1500);
for (const t of times) { const f = [...F].reverse().find((f) => f[0] <= +t); if (f) fs.writeFileSync(`${out}-${t}.jpg`, Buffer.from(f[1], "base64")); }
for (const s of await page.evaluate(() => __s)) if (s[1] >= 0.01) console.log(s[0], "ms, shift", s[1], s[2]);
await browser.close();
