#!/usr/bin/env node
// Opens every page listed in the sitemap (both languages, engines and presets) in Chrome and fails
// on HTTP errors, console errors, uncaught exceptions or a tool that doesn't finish loading.
//
//   npm run build && npm run start          # in one terminal
//   npm run test:smoke                      # in another
//
// SMOKE_URL   base URL to test (default http://localhost:3000)
// CHROME_PATH Chrome/Chromium binary (default: the installed Google Chrome, via channel "chrome")
import { chromium } from "playwright-core";

const base = (process.env.SMOKE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const CONCURRENCY = 4;
// The Go API (sign-in status, visit beacon, premium tools) is not part of this app; locally it is often not running.
const IGNORED_FAILURES = [/\/auth\/me\b/, /\/api\/events\b/, /\/api\/cloud\//];

const sitemap = await fetch(`${base}/sitemap.xml`).then((r) => {
  if (!r.ok) throw new Error(`sitemap.xml: HTTP ${r.status}`);
  return r.text();
});
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => {
  const u = new URL(m[1]);
  return `${base}${u.pathname}`;
});
if (urls.length === 0) throw new Error("sitemap.xml lists no pages");

const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" },
);
const failures = [];

async function check(url) {
  const page = await browser.newPage();
  const problems = [];
  page.on("pageerror", (err) => problems.push(`uncaught: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() !== "error") return;
    const where = msg.location()?.url ?? "";
    if (IGNORED_FAILURES.some((re) => re.test(where) || re.test(msg.text()))) return;
    problems.push(`console: ${msg.text()}`);
  });
  page.on("response", (res) => {
    if (res.status() >= 400 && !IGNORED_FAILURES.some((re) => re.test(res.url()))) {
      problems.push(`HTTP ${res.status()} ${res.url()}`);
    }
  });
  try {
    const res = await page.goto(url, { waitUntil: "load" });
    if (!res || res.status() !== 200) problems.push(`status ${res?.status()}`);
    const lang = new URL(url).pathname.split("/")[1];
    const htmlLang = await page.getAttribute("html", "lang");
    if (htmlLang !== lang) problems.push(`<html lang="${htmlLang}">, expected "${lang}"`);
    if (new URL(url).pathname.includes("/t/")) {
      await page.waitForSelector('[data-tool-state="ready"], [data-tool-state="error"]', { timeout: 20_000 });
      if (await page.$('[data-tool-state="error"]')) problems.push("tool failed to load");
    }
    // Give effects (handoff, workers, lazy chunks) a moment to log errors.
    await page.waitForTimeout(400);
  } catch (err) {
    problems.push(String(err.message ?? err).split("\n")[0]);
  } finally {
    await page.close();
  }
  if (problems.length) failures.push({ url, problems });
  process.stdout.write(problems.length ? "F" : ".");
}

const queue = [...urls];
await Promise.all(
  Array.from({ length: CONCURRENCY }, async () => {
    while (queue.length) await check(queue.shift());
  }),
);
await browser.close();

console.log(`\n${urls.length - failures.length}/${urls.length} pages OK`);
for (const f of failures) console.log(`\n${f.url}\n  ${f.problems.join("\n  ")}`);
process.exit(failures.length ? 1 : 0);
