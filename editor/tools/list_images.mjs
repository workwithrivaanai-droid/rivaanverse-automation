// List large images on article pages: node tools/list_images.mjs URL [URL...]
import { readdirSync } from "node:fs"; import { homedir } from "node:os"; import { join } from "node:path";
import puppeteer from "puppeteer-core";
const base = join(homedir(), ".cache/puppeteer/chrome-headless-shell"); const v = readdirSync(base).sort().pop();
const b = await puppeteer.launch({ executablePath: join(base, v, "chrome-headless-shell-linux64/chrome-headless-shell"), headless: "shell", args: ["--no-sandbox"] });
const p = await b.newPage(); await p.setUserAgent("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36");
for (const u of process.argv.slice(2)) {
  try { await p.goto(u, { waitUntil: "domcontentloaded", timeout: 60000 }); await new Promise(r => setTimeout(r, 4000));
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise(r => setTimeout(r, 150)); } });
    const L = await p.evaluate(() => [...document.querySelectorAll("img")].map(i => [i.currentSrc || i.src, i.naturalWidth, i.naturalHeight, (i.alt||"").slice(0,80)]).filter(x => x[1] >= 600));
    console.log("##", u); L.forEach(x => console.log(JSON.stringify(x)));
  } catch (e) { console.log("FAIL", u, e.message); }
}
await b.close();
