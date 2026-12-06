// Takes README screenshots with headless Chrome: node tests/shots.js [baseUrl]
const puppeteer = require("puppeteer-core");
const fs = require("fs");
const path = require("path");
const base = process.argv[2] || "http://127.0.0.1:8822/";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const docs = path.resolve(__dirname, "../docs");
fs.mkdirSync(docs, { recursive: true });

(async () => {
  const b = await puppeteer.launch({
    executablePath: process.env.CHROME || "/usr/bin/google-chrome",
    headless: "new",
    args: ["--no-sandbox", "--disable-gpu", "--hide-scrollbars"]
  });
  const p = await b.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e)));
  p.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
  await p.evaluateOnNewDocument(() => { localStorage.clear(); });
  await p.setViewport({ width: 1280, height: 1100, deviceScaleFactor: 1 });
  const res = await p.goto(base, { waitUntil: "networkidle0", timeout: 45000 });
  if (!res || res.status() !== 200) throw new Error("status " + (res && res.status()));
  await sleep(400);
  await p.click("#load-sample");
  await sleep(500);
  await p.screenshot({ path: path.join(docs, "home.png"), fullPage: true });
  await p.click("#tab-stats");
  await sleep(400);
  await p.screenshot({ path: path.join(docs, "stats.png"), fullPage: true });
  // Open the newest sample round and show play + scorecard
  await p.click("#tab-history");
  await sleep(300);
  const hasRow = await p.$("[data-open]");
  if (!hasRow) throw new Error("no history rows");
  await p.evaluate(() => document.querySelector("[data-open]").click());
  await sleep(400);
  await p.screenshot({ path: path.join(docs, "play.png"), fullPage: true });
  await p.click("#open-card");
  await sleep(400);
  await p.screenshot({ path: path.join(docs, "scorecard.png"), fullPage: true });
  await p.click("#tab-new");
  await sleep(300);
  await p.screenshot({ path: path.join(docs, "new-round.png"), fullPage: true });
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.goto(base, { waitUntil: "networkidle0" });
  await sleep(300);
  // samples already in localStorage from previous document? New document after goto — evaluateOnNewDocument cleared storage at launch only.
  // After goto, storage may persist in the same browser context... evaluateOnNewDocument runs on every new document and clears storage.
  // Reload sample on mobile.
  const hasSample = await p.$("#load-sample");
  if (hasSample) { await p.click("#load-sample"); await sleep(400); }
  const open = await p.$("[data-open]");
  if (open) await open.click();
  await sleep(400);
  await p.screenshot({ path: path.join(docs, "mobile.png"), fullPage: true });
  await b.close();
  if (errors.length) {
    console.error("CONSOLE ERRORS:\n" + errors.join("\n"));
    process.exit(2);
  }
  console.log("golf shots ok");
})().catch((e) => { console.error(e); process.exit(1); });
