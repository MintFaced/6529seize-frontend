// node timeline.mjs <wave path> [runs]   Main-thread work by kind around the moment the page swaps the server's HTML for its loader.
import { BASE, launch, open } from "./lib.mjs";
const KINDS = ["UpdateLayoutTree", "Layout", "PrePaint", "Paint", "Layerize", "Commit", "ParseHTML", "FunctionCall", "EvaluateScript", "MinorGC", "MajorGC"];
for (let r = 0; r < +(process.argv[3] ?? 3); r++) {
  const browser = await launch(); const { page, cdp } = await open(browser, "mobile"); const events = [];
  cdp.on("Tracing.dataCollected", (e) => events.push(...e.value));
  const done = new Promise((ok) => cdp.once("Tracing.tracingComplete", ok));
  await cdp.send("Tracing.start", { transferMode: "ReportEvents", traceConfig: { includedCategories: ["devtools.timeline", "disabled-by-default-devtools.timeline.stack", "blink.user_timing", "v8"] } });
  await page.goto(BASE + process.argv[2], { waitUntil: "commit" }); await page.waitForTimeout(8000);
  await cdp.send("Tracing.end"); await done;
  const start = Math.min(...events.filter((e) => e.name === "navigationStart" || e.name === "ResourceSendRequest").map((e) => e.ts));
  const at = (e) => (e.ts - start) / 1000; const work = events.filter((e) => e.ph === "X" && KINDS.includes(e.name));
  for (const [from, to] of [[1000, 3400], [3400, 4600], [4600, 7000]]) {
    const sum = {}; for (const e of work) if (at(e) >= from && at(e) < to && e.name !== "FunctionCall" && e.name !== "EvaluateScript") sum[e.name] = (sum[e.name] ?? 0) + e.dur / 1000;
    console.log(`run ${r + 1} ${from}-${to}`, Object.entries(sum).map(([k, v]) => `${k} ${v.toFixed(0)}`).join(", "));
  }
  const big = work.filter((e) => ["UpdateLayoutTree", "Layout"].includes(e.name) && at(e) > 3400 && at(e) < 4800 && e.dur > 8000).sort((a, b) => a.ts - b.ts);
  for (const e of big) { const f = (e.args?.beginData?.stackTrace ?? [])[0]; console.log(`   ${at(e).toFixed(0)} ${e.name} ${(e.dur / 1000).toFixed(0)} ms`, f ? `forced by ${f.functionName || "(anon)"} ${f.url?.split("/").pop()}:${f.lineNumber}:${f.columnNumber}` : "not forced", e.args?.elementCount ?? ""); }
  await browser.close();
}
