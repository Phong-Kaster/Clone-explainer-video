import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { startStaticServer, REPO_ROOT } from "../../core/render/server.mjs";
import { launchHeadlessBrowser } from "../../core/render/browser.mjs";
import { runReadcheck } from "../../core/render/readcheck.mjs";
import { renderExplainer } from "../../core/render/render-video.mjs";

const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
const html = path.join(here, "index.html");
const out = path.join(REPO_ROOT, "out", "abbottabad");
const py = path.join(REPO_ROOT, ".venv", "Scripts", "python.exe");
const [mode, arg] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });

async function stills(times) {
  const srv = await startStaticServer({ rootDir: REPO_ROOT });
  const browser = await launchHeadlessBrowser();
  const errors = [];
  try {
    const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
    const page = await ctx.newPage();
    page.on("pageerror", e => errors.push(e.message));
    page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
    await page.goto(`${srv.baseUrl}/films/abbottabad-raid/index.html?aspect=16:9&capture=1`, { waitUntil: "networkidle" });
    await page.waitForFunction(() => window.READY === true, null, { timeout: 20000 });
    for (const t of times) {
      const t0 = Date.now();
      await page.evaluate(s => window.seekTo(s), t);
      await page.screenshot({ path: path.join(out, `still-${String(t).padStart(5, "0")}.png`) });
      console.log(`t=${t} ${Date.now() - t0}ms`);
    }
  } finally {
    await browser.close();
    await srv.close();
  }
  if (errors.length) console.log("PAGE ERRORS:\n" + errors.join("\n"));
}

async function qa() {
  const r = await runReadcheck({ target: html, aspects: ["16:9"], samples: 16 });
  console.log(JSON.stringify({ passed: r.passed, issues: r.aspects["16:9"].issues }, null, 1).slice(0, 6000));
}

async function film() {
  const meta = JSON.parse(fs.readFileSync(path.join(here, "events.json"), "utf8"));
  const eventsPath = path.join(out, "events.json");
  fs.writeFileSync(eventsPath, JSON.stringify(meta.events));
  const mix = path.join(out, "mix.wav");
  execFileSync(py, [path.join(REPO_ROOT, "core/audio/mix_master.py"), "--duration", String(meta.duration), "--bgm", meta.bgm, "--events-json", eventsPath, "--voice", path.join(out, "voice.wav"), "--out", mix], { stdio: "inherit" });
  const t0 = Date.now();
  await renderExplainer({ target: html, aspect: "16:9", fps: 30, duration: meta.duration, outMp4: path.join(out, "abbottabad-part1-opening.mp4"), audioPath: mix });
  console.log(`rendered in ${Math.round((Date.now() - t0) / 1000)}s`);
}

async function dumpEvents() {
  const srv = await startStaticServer({ rootDir: REPO_ROOT });
  const browser = await launchHeadlessBrowser();
  try {
    const page = await (await browser.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
    await page.goto(`${srv.baseUrl}/films/abbottabad-raid/index.html?aspect=16:9&capture=1`, { waitUntil: "networkidle" });
    await page.waitForFunction(() => window.READY === true);
    const meta = await page.evaluate(() => ({ duration: window.DUR, events: window.EV, bgm: window.EXPLAINER_META.bgm }));
    fs.writeFileSync(path.join(here, "events.json"), JSON.stringify(meta, null, 1));
    console.log(`events: ${meta.events.length}, duration ${meta.duration}`);
  } finally {
    await browser.close();
    await srv.close();
  }
}

if (mode === "stills") await stills(arg.split(",").map(Number));
else if (mode === "qa") await qa();
else if (mode === "events") await dumpEvents();
else if (mode === "film") { await dumpEvents(); await film(); }
else console.log("usage: node make.mjs stills 1,2,3 | qa | film");
