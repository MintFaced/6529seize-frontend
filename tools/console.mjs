// Opens the main pages on the "after" server and prints console errors.
import { createRequire } from "node:module"; import path from "node:path";
const { chromium } = createRequire(path.join(process.env.GITHUB_WORKSPACE, "before/package.json"))("playwright");
const br = await chromium.launch();
for (const [name, port] of [["before", 3002], ["after", 3001]]) for (const p of (process.env.PAGES ?? "/ /museum /the-memes/1 /the-memes /punk6529 /waves/b6128077-ea78-4dd9-b381-52c4eadb2077 /waves/b38288e6-ca9d-45ce-8323-3dc5e094f04e").split(" ")) {
  const page = await br.newPage(); const e = new Map(); const add = (t) => { t = t.replace(/https?:\/\/\S+/g, "URL").slice(0, 160); e.set(t, (e.get(t) ?? 0) + 1); };
  page.on("console", (m) => m.type() === "error" && add(m.text())); page.on("pageerror", (x) => add("PAGEERROR " + x.message));
  const r = await page.goto(`http://localhost:${port}${p}`).catch((x) => null); await page.waitForTimeout(8000); console.log(name, p, r?.status(), JSON.stringify([...e])); await page.close(); }
await br.close();
