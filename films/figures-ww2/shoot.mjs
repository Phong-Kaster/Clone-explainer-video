import fs from "node:fs";
import path from "node:path";
import { startStaticServer, REPO_ROOT } from "../../core/render/server.mjs";
import { launchHeadlessBrowser } from "../../core/render/browser.mjs";

const out = path.join(REPO_ROOT, "out", "dna");
fs.mkdirSync(out, { recursive: true });
const srv = await startStaticServer({ rootDir: REPO_ROOT });
const browser = await launchHeadlessBrowser();
try {
  for (const view of ["scene", "lineup"]) {
    const page = await (await browser.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.goto(`${srv.baseUrl}/films/figures-ww2/index.html?aspect=16:9&capture=1&view=${view}`, { waitUntil: "networkidle" });
    await page.waitForFunction(() => window.READY === true, null, { timeout: 20000 });
    await page.evaluate(() => window.seekTo(0));
    const file = path.join(out, `5-ww2-${view}.png`);
    await page.screenshot({ path: file });
    console.log(file, errors.join(" | "));
  }
} finally {
  await browser.close();
  await srv.close();
}
