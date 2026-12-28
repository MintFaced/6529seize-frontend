// node measure.mjs <mobile|desktop> <runs> <path...>   env: REQ=1 lists data requests, WAIT=ms, COV=1 code coverage
import { BASE, launch, open } from "./lib.mjs";
const [, , mode, runs, ...paths] = process.argv;
const browser = await launch();
const med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
for (const p of paths) {
  const all = [];
  for (let i = 0; i < +runs; i++) {
    const { ctx, page, cdp } = await open(browser, mode);
    const R = new Map(); let t0;
    cdp.on("Network.requestWillBeSent", (e) => { t0 ??= e.timestamp; R.set(e.requestId, { u: e.request.url, s: e.timestamp - t0 }); });
    cdp.on("Network.loadingFinished", (e) => { const r = R.get(e.requestId); if (r) { r.b = e.encodedDataLength; r.e = e.timestamp - t0; } });
    await page.addInitScript(() => {
      window.__p = { lcp: 0, lt: [], cls: 0 };
      new PerformanceObserver((l) => l.getEntries().forEach((e) => (__p.lcp = e.startTime))).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((l) => l.getEntries().forEach((e) => __p.lt.push([e.startTime, e.duration]))).observe({ type: "longtask", buffered: true });
      new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) __p.cls += e.value; })).observe({ type: "layout-shift", buffered: true });
    });
    if (process.env.COV) await page.coverage.startJSCoverage();
    await page.goto(BASE + p, { waitUntil: "commit" });
    await page.waitForTimeout(+(process.env.WAIT ?? 11000));
    const m = await page.evaluate(() => ({ ...__p, fcp: performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0, dom: document.querySelectorAll("*").length, drops: document.querySelectorAll("[data-drop-id],[id^=drop-]").length }));
    const rs = [...R.values()]; const js = rs.filter((r) => /_next\/static.*\.js/.test(r.u));
    const row = { fcp: m.fcp, lcp: m.lcp, tbt: m.lt.filter((x) => x[0] >= m.fcp).reduce((a, x) => a + Math.max(0, x[1] - 50), 0), cls: m.cls, jsKB: js.reduce((a, r) => a + (r.b ?? 0), 0) / 1024, jsFiles: js.length, api: rs.filter((r) => /\/\/api\./.test(r.u)).length, prefetches: rs.filter((r) => /[?&]_rsc=/.test(r.u)).length, drops: m.drops, dom: m.dom };
    if (process.env.COV) { let tot = 0, used = 0; for (const e of await page.coverage.stopJSCoverage()) { if (!e.source) continue; const a = new Uint8Array(e.source.length).fill(1); e.functions.flatMap((f) => f.ranges).sort((x, y) => y.endOffset - y.startOffset - (x.endOffset - x.startOffset)).forEach((r) => a.fill(r.count ? 1 : 0, r.startOffset, r.endOffset)); tot += a.length; used += a.reduce((x, y) => x + y, 0); } row.usedPct = (100 * used) / tot; }
    all.push(row);
    if (process.env.REQ && i === 0) for (const r of rs.filter((r) => !/_next\/static/.test(r.u))) console.log(`${(r.s * 1000).toFixed(0).padStart(6)} ${((r.b ?? 0) / 1024).toFixed(1).padStart(7)}KB ${r.u.slice(0, 150)}`);
    await ctx.close();
  }
  const o = {}; for (const k of Object.keys(all[0])) o[k] = +med(all.map((r) => r[k])).toFixed(k === "cls" ? 3 : 0);
  // A wave that shows drops: 0 never became interactive. Throw the run away: its other numbers are false.
  const dead = /^\/waves\/[^/]+$/.test(p) && all.some((r) => r.drops === 0);
  console.log(mode, p, `median of ${runs}`, JSON.stringify(o), dead ? "INVALID: chat never loaded" : "");
}
await browser.close();
