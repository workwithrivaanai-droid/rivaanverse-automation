#!/usr/bin/env node
// Capture the real page element that contains a quote, phone-readable (narrow viewport, 3x), for Case File "Doc" crops.
// Usage: node tools/capture_quote.mjs OUT_DIR 'name|url|exact text snippet' ['name|url|snippet' ...]
// Saves <name>.png (the smallest block element, p/li/h1/td/blockquote, containing the snippet) and prints its size.
// Also prints the snippet's bounding box inside the crop (CSS px x3), so highlight bars can be placed exactly.
import { mkdirSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import puppeteer from "puppeteer-core";

const [outDir, ...targets] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const base = join(homedir(), ".cache/puppeteer/chrome-headless-shell");
const version = readdirSync(base).sort().pop();
const executablePath = join(base, version, "chrome-headless-shell-linux64/chrome-headless-shell");
const browser = await puppeteer.launch({ executablePath, headless: "shell", args: ["--no-sandbox"], protocolTimeout: 120000 });

for (const target of targets) {
  const [name, url, snippet] = target.split("|");
  const page = await browser.newPage();
  await page.setViewport({ width: 460, height: 1400, deviceScaleFactor: 3 });
  await page.setUserAgent("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/134 Safari/537.36");
  try {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
    await new Promise((r) => setTimeout(r, 4000));
    // Hide sticky headers, cookie banners and ads that would overlap the crop.
    await page.evaluate(() => { for (const e of document.querySelectorAll("body *")) { const cs = getComputedStyle(e); if (cs.position === "fixed" || cs.position === "sticky") e.style.display = "none"; } });
    const box = await page.evaluate((snip) => {
      const norm = (s) => s.replace(/\s+/g, " ").replace(/[’']/g, "'").replace(/[“”]/g, '"');
      const want = norm(snip);
      const els = [...document.querySelectorAll("p,li,h1,h2,blockquote,td,figcaption")].filter((e) => norm(e.innerText).includes(want));
      if (!els.length) return null;
      const el = els.sort((a, b) => a.innerText.length - b.innerText.length)[0];
      el.scrollIntoView({ block: "center" });
      const r = el.getBoundingClientRect();
      // locate the snippet inside the element for highlight placement
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let text = "", nodes = [];
      while (walker.nextNode()) { nodes.push([walker.currentNode, text.length]); text += walker.currentNode.textContent; }
      const idx = norm(text).indexOf(want);
      let hl = null;
      if (idx >= 0) {
        const at = (k) => { for (let i = nodes.length - 1; i >= 0; i--) if (nodes[i][1] <= k) return [nodes[i][0], k - nodes[i][1]]; };
        const [n1, o1] = at(idx), [n2, o2] = at(idx + want.length);
        const range = document.createRange();
        range.setStart(n1, Math.min(o1, n1.length)); range.setEnd(n2, Math.min(o2, n2.length));
        hl = [...range.getClientRects()].map((q) => [q.left - r.left + 8, q.top - r.top + 8, q.width, q.height].map((v) => Math.round(v)));
      }
      return { x: r.left - 8, y: r.top - 8, w: r.width + 16, h: r.height + 16, hl };
    }, snippet);
    if (!box) { console.log("NOTFOUND", name, url); await page.close(); continue; }
    await new Promise((r) => setTimeout(r, 400));
    const fresh = await page.evaluate((snip) => {
      const norm = (s) => s.replace(/\s+/g, " ").replace(/[’']/g, "'").replace(/[“”]/g, '"');
      const els = [...document.querySelectorAll("p,li,h1,h2,blockquote,td,figcaption")].filter((e) => norm(e.innerText).includes(norm(snip)));
      const r = els.sort((a, b) => a.innerText.length - b.innerText.length)[0].getBoundingClientRect();
      return { x: Math.max(0, r.left + window.scrollX - 8), y: Math.max(0, r.top + window.scrollY - 8), width: r.width + 16, height: r.height + 16 };
    }, snippet);
    await page.screenshot({ path: join(outDir, `${name}.png`), clip: fresh });
    console.log("ok", name, JSON.stringify({ cssW: Math.round(fresh.width), cssH: Math.round(fresh.height), aspect: +(fresh.height / fresh.width).toFixed(4), hlCss: box.hl }));
  } catch (e) {
    console.log("FAIL", name, url, e.message);
  }
  await page.close();
}
await browser.close();
