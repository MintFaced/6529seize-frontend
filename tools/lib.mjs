// Shared setup. REPO = path to the frontend checkout (for its playwright). BASE = server under test.
import { createRequire } from "node:module";
import path from "node:path";
const REPO = process.env.REPO ?? process.cwd();
const { chromium } = createRequire(path.join(REPO, "package.json"))("playwright");
export const BASE = process.env.BASE ?? "http://localhost:3001";
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36";
export const launch = () => chromium.launch({
  ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}),
  ...(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: "localhost,127.0.0.1" } } : {}),
});
/** mode: "mobile" = 412px, 4x CPU, 9 Mbps, 60 ms. "desktop" = 1350px, no throttling. */
export async function open(browser, mode) {
  const mobile = mode === "mobile";
  const ctx = await browser.newContext(mobile
    ? { viewport: { width: 412, height: 823 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: UA }
    : { viewport: { width: 1350, height: 900 } });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Network.enable");
  if (mobile) {
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 60, downloadThroughput: 9e6 / 8, uploadThroughput: 3e6 / 8 });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  }
  return { ctx, page, cdp };
}
