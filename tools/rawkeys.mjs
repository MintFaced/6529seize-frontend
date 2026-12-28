// Looks for raw text keys on screen: on a fresh load, and after moving there by clicking a link. Signed out.
import { createRequire } from "node:module"; import path from "node:path"; import fs from "node:fs";
const W = process.env.GITHUB_WORKSPACE; const { chromium } = createRequire(path.join(W, "before/package.json"))("playwright");
const keys = new Set(); const walk = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (/\.(ts|json)$/.test(f.name)) for (const m of fs.readFileSync(p, "utf8").matchAll(/"([A-Za-z][\w-]*(?:\.[\w-]+)+)"\s*:/g)) keys.add(m[1]); } };
walk(path.join(W, "after/i18n")); console.log("keys known", keys.size);
const MAIN = "/waves/b6128077-ea78-4dd9-b381-52c4eadb2077";
const PAGES = ["/", "/museum", "/the-memes", "/the-memes/1", "/punk6529", "/punk6529/collected", "/punk6529/rep", "/punk6529/subscriptions", MAIN, `${MAIN}?view=leaderboard`, "/waves", "/messages", "/tools", "/delegation/delegation-center", "/nextgen", "/nft-activity", "/network", "/network/groups", "/meme-calendar", "/about/the-memes", "/join-6529", "/discover", "/collect", "/6529-gradient"];
const find = (page) => page.evaluate(() => { const out = [document.body.innerText, document.title]; for (const e of document.querySelectorAll("[aria-label],[title],[placeholder],[alt]")) for (const a of ["aria-label", "title", "placeholder", "alt"]) out.push(e.getAttribute(a) ?? ""); return out.join("\n"); }).then((t) => [...new Set((t.match(/[A-Za-z][\w-]*(?:\.[\w-]+)+/g) ?? []).filter((k) => keys.has(k)))]);
const br = await chromium.launch(); let bad = 0; const say = (how, p, status, k) => { if (k.length) bad++; console.log(how, p, status ?? "", k.length ? "RAW " + k.join(" ") : "clean"); };
const watch = async (page, ms) => { const seen = new Set(); for (let t = 0; t < ms; t += 250) { for (const k of await find(page).catch(() => [])) seen.add(k); await page.waitForTimeout(250); } return [...seen]; };
for (const p of PAGES) { const page = await br.newPage(); const r = await page.goto("http://localhost:3001" + p, { waitUntil: "commit" }).catch(() => null); say("fresh", p, r?.status(), await watch(page, 6000)); await page.close(); }
for (const p of PAGES) { const page = await br.newPage(); await page.goto("http://localhost:3001/museum").catch(() => null); await page.waitForTimeout(3000); await page.evaluate(() => { window.__kept = true; });
  await page.evaluate((h) => window.next.router.push(h), p).catch(() => null); const k = await watch(page, 6000); say("moved", p, (await page.evaluate(() => window.__kept === true)) ? "in-app" : "RELOADED", k); await page.close(); }
console.log("pages with raw keys:", bad); await br.close();
