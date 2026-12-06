#!/usr/bin/env node
// Sums the JS a prerendered page loads on first visit (every <script src> in its HTML).
// Next 16 + Turbopack no longer prints "First Load JS", so phases use this as the budget check.
// Usage: node scripts/first-load-js.mjs [route-html ...]   (default: the home page)
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const root = process.cwd();
const pages = process.argv.slice(2);
const candidates = pages.length ? pages : ["en.html", "index.html"];
const appDir = join(root, ".next/server/app");

for (const rel of candidates) {
  const file = join(appDir, rel);
  if (!existsSync(file)) continue;
  const html = readFileSync(file, "utf8");
  const srcs = [...new Set([...html.matchAll(/<script[^>]+src="([^"]+\.js)"/g)].map((m) => m[1]))];
  let raw = 0;
  let gz = 0;
  for (const src of srcs) {
    const path = join(root, ".next", src.replace(/^\/_next\//, ""));
    const buf = readFileSync(path);
    raw += buf.length;
    gz += gzipSync(buf, { level: 9 }).length;
  }
  const kb = (n) => (n / 1024).toFixed(1);
  console.log(`${rel}: ${srcs.length} scripts, ${kb(raw)} kB raw, ${kb(gz)} kB gzip`);
  if (!pages.length) break;
}
