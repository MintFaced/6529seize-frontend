// Checks intent links on the "after" server: keyboard focus warms, modified and middle clicks open a new tab.
import { createRequire } from "node:module"; import path from "node:path";
const { chromium } = createRequire(path.join(process.env.GITHUB_WORKSPACE, "before/package.json"))("playwright");
const B = "http://localhost:3001"; const br = await chromium.launch(); const ctx = await br.newContext({ viewport: { width: 1350, height: 900 } }); const page = await ctx.newPage();
const js = []; page.on("request", (r) => /_rsc=|_next\/static.*\.js/.test(r.url()) && js.push(r.url()));
await page.goto(B + "/museum"); await page.waitForTimeout(6000); const l = page.locator('nav a[href="/waves"]').first();
let n = js.length; await l.focus(); await page.waitForTimeout(3000); console.log("requests started by keyboard focus:", js.length - n);
for (const [name, o] of [["ctrl click", { modifiers: ["Control"] }], ["middle click", { button: "middle" }]]) { const [p] = await Promise.all([ctx.waitForEvent("page", { timeout: 8000 }).catch(() => [null]), l.click(o)]); await page.waitForTimeout(1000); console.log(name, "new tab:", p?.url?.() ?? "none", "| first tab stays on", new URL(page.url()).pathname); await p?.close?.(); }
await br.close();
