// node back.mjs <path>   Opens /museum, then the path, then presses Back. Prints the address and history length each time.
import { BASE, launch, open } from "./lib.mjs";
const browser = await launch(); const { page } = await open(browser, "desktop");
const say = async (l) => console.log(l, page.url().replace(BASE, ""), "history", await page.evaluate(() => history.length));
await page.goto(BASE + "/museum"); await page.waitForTimeout(4000); await say("start");
await page.goto(BASE + process.argv[2]); await page.waitForTimeout(7000); await say("opened");
for (let i = 1; i < 3; i++) { await page.goBack({ waitUntil: "commit" }); await page.waitForTimeout(5000); await say(`back ${i}`); }
await browser.close();
