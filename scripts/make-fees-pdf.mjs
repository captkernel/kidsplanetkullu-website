// Regenerate the downloadable fee PDF from the built /fees/ page, so the PDF always says exactly
// what the page says. Run after `npm run build`, then build again (or publish) so out/ carries it:
//   node scripts/make-fees-pdf.mjs
// Serves out/ on a throwaway local port, prints /fees/ with the page's own print CSS (A4, 14 mm,
// @media print in globals.css) through Chrome, writes public/fees/kids-planet-fees-2026-27.pdf
// (and the copy in out/), then stops the server. Playwright comes from dashboard/node_modules and
// uses the installed Chrome (channel "chrome"): the bundled browser is not installed here.
import { createServer } from "node:http";
import { readFileSync, existsSync, statSync, copyFileSync, mkdirSync } from "node:fs";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "out");
const PDF_REL = "fees/kids-planet-fees-2026-27.pdf";
const require = createRequire("C:/Claude/KidsPlanet/dashboard/package.json");
const { chromium } = require("playwright");

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".json": "application/json", ".txt": "text/plain" };
const server = createServer((req, res) => {
  let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  let file = join(OUT, p);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  if (!existsSync(file)) file = join(OUT, p + ".html");
  if (!file.startsWith(OUT) || !existsSync(file)) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" });
  res.end(readFileSync(file));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const port = server.address().port;

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${port}/fees/`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.emulateMedia({ media: "print" });
  const dst = join(ROOT, "public", PDF_REL);
  mkdirSync(dirname(dst), { recursive: true });
  await page.pdf({ path: dst, preferCSSPageSize: true, printBackground: true });
  if (existsSync(join(OUT, "fees"))) copyFileSync(dst, join(OUT, PDF_REL));
  console.log(`make-fees-pdf: wrote ${dst}`);
} finally {
  await browser.close();
  server.close();
}
