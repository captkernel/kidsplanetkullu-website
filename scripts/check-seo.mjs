// SEO and facts checks on the exported site (out/). Fails (exit 1) on any error, so
// scripts/publish.ps1 refuses to publish. Run after `npm run build`:
//   node scripts/check-seo.mjs [outDir]
//
// Every page: no "CBSE"/"ICSE"/"affiliated" text, no "185 children", no g.page review link, no
// WhatsApp link to the old number (wa.me/919418023454).
// Fees: never a sum (Karan, 20 Dec 2026). No "Yearly total", "First year", "total for the year" or
// any old computed total (40,400 52,400 42,000 52,000 48,000 58,000, with or without commas or ₹)
// in any page, its JSON-LD, llms.txt, llms-full.txt, or the text of any PDF in out/.
// Indexable pages (no noindex, not a redirect stub): exactly one canonical, unique across the site,
// equal to og:url and to the page's own address; exactly one H1; a title without a doubled
// "| Kids Planet School, Kullu" suffix; valid JSON-LD including a page node tied to #website and
// #school; inner pages also need a visible breadcrumb that matches their BreadcrumbList.
// Sitemap: every URL has an exported page, a Markdown mirror (index.md) and a section in
// llms-full.txt.
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM } from "jsdom";
import { pdfText } from "./pdf-text.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = process.argv[2] || join(ROOT, "out");
const SITE = "https://kidsplanetkullu.com";
const SUFFIX = "| Kids Planet School, Kullu";
// Folders that are not site pages: Next internals, and staff marketing material.
const SKIP_DIRS = new Set(["_next", "_not-found", "marketing"]);

const errors = [];
const warnings = [];
const err = (page, msg) => errors.push(`${page}: ${msg}`);

if (!existsSync(OUT)) {
  console.error(`check-seo: ${OUT} not found. Run npm run build first.`);
  process.exit(1);
}

function htmlFiles(dir) {
  const found = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      if (!SKIP_DIRS.has(name)) found.push(...htmlFiles(p));
    } else if (name.endsWith(".html")) found.push(p);
  }
  return found;
}

const pagePath = (file) => {
  const rel = relative(OUT, file).split(sep).join("/");
  if (rel === "index.html") return "/";
  if (rel.endsWith("/index.html")) return "/" + rel.slice(0, -"index.html".length);
  return "/" + rel;
};

const BANNED_TEXT = [
  [/\bCBSE\b/i, '"CBSE"'],
  [/\bICSE\b/i, '"ICSE"'],
  [/affiliat/i, '"affiliated"'],
  [/\b185 children\b/i, '"185 children"'],
];

// Fee totals. Matched on text with all whitespace removed, so PDF text (one glyph per run) and
// "Yearly  total" both count.
const FEE_TOTAL_TEXT = [
  [/yearlytotal/i, '"Yearly total"'],
  [/firstyear(?!s)/i, '"First year"'],
  [/totalfortheyear/i, '"total for the year"'],
  [/(?<![\d,.])(?:40,?400|52,?400|42,?000|52,?000|48,?000|58,?000)(?![\d,])/, "a fee total (40,400 / 52,400 / 42,000 / 52,000 / 48,000 / 58,000)"],
];
const feeTotalHits = (t) => {
  const flat = t.replace(/\s+/g, "");
  return FEE_TOTAL_TEXT.filter(([re]) => re.test(flat)).map(([, label]) => label);
};

const canonicals = new Map();
const indexable = [];

for (const file of htmlFiles(OUT)) {
  const path = pagePath(file);
  const html = readFileSync(file, "utf8");
  const doc = new JSDOM(html).window.document;

  // ---- every page
  for (const a of doc.querySelectorAll("a[href]")) {
    const href = a.getAttribute("href");
    if (/(^|\/\/|\.)g\.page\b/i.test(href)) err(path, `Google review link ${href}`);
    if (/wa\.me\/919418023454/.test(href)) err(path, `WhatsApp link to the old number ${href}`);
  }
  const ld = [...doc.querySelectorAll('script[type="application/ld+json"]')];
  doc.querySelectorAll("script, style, noscript, template").forEach((n) => n.remove());
  const text = (doc.body?.textContent || "").replace(/\s+/g, " ");
  const ldText = ld.map((s) => s.textContent).join(" ");
  for (const [re, label] of BANNED_TEXT) {
    if (re.test(text) || re.test(ldText)) err(path, `banned text ${label}`);
  }
  for (const label of feeTotalHits(`${text} ${ldText}`)) err(path, `fee total shown: ${label}`);

  // ---- indexable pages only
  const robots = doc.querySelector('meta[name="robots"]')?.getAttribute("content") || "";
  const redirect = doc.querySelector('meta[http-equiv="refresh" i]');
  if (/noindex/i.test(robots) || redirect || path === "/404.html" || path === "/404/") continue;
  indexable.push(path);

  const canon = [...doc.querySelectorAll('link[rel="canonical"]')].map((l) => l.getAttribute("href"));
  if (canon.length !== 1) err(path, `${canon.length} canonical links (want 1)`);
  const c = canon[0];
  if (c) {
    if (canonicals.has(c)) err(path, `canonical ${c} duplicates ${canonicals.get(c)}`);
    canonicals.set(c, path);
    if (c !== `${SITE}${path}`) err(path, `canonical ${c} is not this page (${SITE}${path})`);
    const og = doc.querySelector('meta[property="og:url"]')?.getAttribute("content");
    if (og !== c) err(path, `og:url ${og} != canonical ${c}`);
  }

  const h1 = doc.querySelectorAll("h1").length;
  if (h1 !== 1) err(path, `${h1} H1 headings (want 1)`);

  const title = doc.querySelector("title")?.textContent || "";
  if (!title.trim()) err(path, "no <title>");
  if (title.split(SUFFIX).length > 2 || /Kids Planet School, Kullu \| Kids Planet School/.test(title))
    err(path, `doubled title suffix: "${title}"`);

  let nodes = [];
  if (!ld.length) err(path, "no JSON-LD");
  for (const s of ld) {
    try {
      const data = JSON.parse(s.textContent);
      const list = Array.isArray(data) ? data : data["@graph"] || [data];
      nodes.push(...list);
    } catch (e) {
      err(path, `invalid JSON-LD: ${e.message}`);
    }
  }
  const page = nodes.find(
    (n) => n?.isPartOf?.["@id"] === `${SITE}/#website` && n?.about?.["@id"] === `${SITE}/#school`
  );
  if (!page) err(path, "no page JSON-LD with isPartOf #website and about #school");

  if (path !== "/") {
    const nav = doc.querySelector('nav[aria-label="Breadcrumb"]');
    const crumbs = nodes.find((n) => n?.["@type"] === "BreadcrumbList");
    if (!nav) err(path, "no visible breadcrumb");
    if (!crumbs) err(path, "no BreadcrumbList JSON-LD");
    if (nav && crumbs) {
      const visible = [...nav.querySelectorAll("li")].map((li) => li.textContent.trim());
      const marked = crumbs.itemListElement.map((i) => i.name);
      if (visible.join(" > ") !== marked.join(" > "))
        err(path, `breadcrumb "${visible.join(" > ")}" != BreadcrumbList "${marked.join(" > ")}"`);
      const last = crumbs.itemListElement[crumbs.itemListElement.length - 1]?.item;
      if (last !== `${SITE}${path}`) err(path, `BreadcrumbList ends at ${last}, not this page`);
    }
  }
}

// ---- sitemap, mirrors, llms-full.txt
const sitemapFile = join(OUT, "sitemap.xml");
const llmsFull = existsSync(join(OUT, "llms-full.txt")) ? readFileSync(join(OUT, "llms-full.txt"), "utf8") : null;
if (!llmsFull) err("/llms-full.txt", "missing (run node scripts/gen-ai-files.mjs)");
if (!existsSync(sitemapFile)) err("/sitemap.xml", "missing");
else {
  const urls = [...readFileSync(sitemapFile, "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  if (!urls.length) err("/sitemap.xml", "no URLs");
  for (const u of urls) {
    const p = new URL(u).pathname;
    if (!existsSync(join(OUT, p, "index.html"))) err("/sitemap.xml", `${u} has no exported page`);
    if (!indexable.includes(p)) err("/sitemap.xml", `${u} is not an indexable page`);
    if (/\.md$|\/go\/|\/parent\/|\/admissions\/status\/|\/links\//.test(p)) err("/sitemap.xml", `${u} must not be in the sitemap`);
    if (!existsSync(join(OUT, p, "index.md"))) err(p, "no Markdown mirror index.md");
    if (llmsFull && !llmsFull.includes(`URL: ${u}\n`)) err("/llms-full.txt", `missing ${u}`);
  }
  for (const p of indexable) if (!urls.includes(`${SITE}${p}`)) warnings.push(`${p}: indexable but not in the sitemap`);
}
const llms = existsSync(join(OUT, "llms.txt")) ? readFileSync(join(OUT, "llms.txt"), "utf8") : "";
if (/wa\.me\/919418023454/.test(llms + (llmsFull || ""))) err("/llms.txt", "WhatsApp link to the old number");
if (/\bCBSE\b|\bICSE\b|affiliat|185 children/i.test(llms)) err("/llms.txt", "banned text");
if (!llms.includes("/llms-full.txt")) err("/llms.txt", "does not link /llms-full.txt");
for (const label of feeTotalHits(llms)) err("/llms.txt", `fee total shown: ${label}`);
for (const label of feeTotalHits(llmsFull || "")) err("/llms-full.txt", `fee total shown: ${label}`);

// PDFs published with the site (the fees PDF): same fee-total rule on their text.
function pdfFiles(dir) {
  const found = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      if (!SKIP_DIRS.has(name)) found.push(...pdfFiles(p));
    } else if (name.toLowerCase().endsWith(".pdf")) found.push(p);
  }
  return found;
}
for (const file of pdfFiles(OUT)) {
  const rel = "/" + relative(OUT, file).split(sep).join("/");
  const t = pdfText(readFileSync(file));
  if (!t.replace(/\s+/g, "")) err(rel, "no readable text (cannot check it for fee totals)");
  for (const label of feeTotalHits(t)) err(rel, `fee total shown: ${label}`);
}

for (const w of warnings) console.log(`warn  ${w}`);
if (errors.length) {
  for (const e of errors) console.log(`FAIL  ${e}`);
  console.log(`check-seo: ${errors.length} error(s) in ${indexable.length} indexable pages.`);
  process.exit(1);
}
console.log(`check-seo: OK, ${indexable.length} indexable pages checked, ${canonicals.size} canonicals, no errors.`);
