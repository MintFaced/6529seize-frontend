// node trace.mjs <mobile|desktop> <wave path>   What is on screen, moment by moment, while a wave opens.
import { BASE, launch, open } from "./lib.mjs";
const browser = await launch(); const { page } = await open(browser, process.argv[2]);
await page.addInitScript(() => { const L = (window.__l = []); let prev = "";
  const vis = (s) => [...document.querySelectorAll(s)].filter((e) => e.getBoundingClientRect().height > 0 && getComputedStyle(e).visibility === "visible");
  const tick = () => { const s = JSON.stringify({ loaders: vis("output,[role=status]").map((e) => e.getAttribute("aria-label") || e.textContent.slice(0, 20)).filter(Boolean), serverMessages: vis("[data-public-wave-feed]").length > 0, chat: vis("[data-drop-id],[id^=drop-]").length }); if (s !== prev) { prev = s; L.push([performance.now() | 0, JSON.parse(s)]); } requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
await page.goto(BASE + process.argv[3], { waitUntil: "commit" }); await page.waitForTimeout(+(process.env.WAIT ?? 10000));
const L = await page.evaluate(() => __l); L.forEach(([t, s]) => console.log(String(t).padStart(6), JSON.stringify(s)));
const first = L.find(([, s]) => s.serverMessages || s.chat); const live = L.find(([, s]) => s.chat);
const gap = first && live ? L.filter(([t, s]) => t > first[0] && t < live[0] && !s.serverMessages && !s.chat).length : null;
console.log(`first message ${first?.[0] ?? "never"} ms, live chat ${live?.[0] ?? "never"} ms, blank steps in between: ${gap}`);
await browser.close();
