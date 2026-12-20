// After `next build`: write AI-readable copies of the site FROM THE BUILT PAGES, so they can never
// drift from what visitors see.
//   out/llms-full.txt          the main text of every sitemap page: title, URL, then clean text
//   out/<path>/index.md        a Markdown mirror of each sitemap page (out/index.md for the home page)
// Only the page's <main> is used, so the header, footer and bottom bar are not repeated. Pages kept
// out: /parent/, /admissions/status/, /links/, /go/* (none of them are in the sitemap anyway).
// The mirrors are NOT added to the sitemap. Run by `npm run build` (package.json).
//   node scripts/gen-ai-files.mjs [outDir]
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM } from "jsdom";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = process.argv[2] || join(ROOT, "out");
const SITE = "https://kidsplanetkullu.com";
const EXCLUDE = [/^\/parent\//, /^\/admissions\/status\//, /^\/links\//, /^\/go\//];

const sitemap = readFileSync(join(OUT, "sitemap.xml"), "utf8");
const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map((m) => new URL(m[1]).pathname)
  .filter((p) => !EXCLUDE.some((re) => re.test(p)));

const BLOCK = new Set(["P", "DIV", "SECTION", "ARTICLE", "ASIDE", "HEADER", "FOOTER", "FIGURE", "FIGCAPTION", "BLOCKQUOTE", "DL", "DETAILS", "NAV", "OL", "UL", "TABLE", "FORM"]);
const DROP = "script, style, noscript, svg, iframe, button, form, input, select, textarea, [aria-hidden='true'], nav[aria-label='Breadcrumb'], .print-only";

const abs = (href) => {
  try {
    return new URL(href, SITE).href;
  } catch {
    return href;
  }
};
const squash = (s) => s.replace(/\s+/g, " ");

function inline(node) {
  let s = "";
  for (const c of node.childNodes) s += render(c);
  return s;
}

function render(node) {
  if (node.nodeType === 3) return squash(node.textContent);
  if (node.nodeType !== 1) return "";
  const tag = node.tagName;
  const text = () => inline(node).trim();
  switch (tag) {
    case "H1": case "H2": case "H3": case "H4": case "H5": case "H6":
      return `\n\n${"#".repeat(Number(tag[1]))} ${text().replace(/\s*\n\s*/g, " ")}\n\n`;
    case "P":
      return `\n\n${text()}\n\n`;
    case "BR":
      return "\n";
    case "STRONG": case "B": {
      const t = text();
      return t ? `**${t}**` : "";
    }
    case "EM": case "I": {
      const t = text();
      return t ? `*${t}*` : "";
    }
    case "A": {
      const t = text();
      const href = node.getAttribute("href") || "";
      if (!t) return "";
      if (!href || href.startsWith("#")) return ` ${t} `;
      return ` [${t}](${abs(href)}) `;
    }
    case "IMG": {
      const alt = (node.getAttribute("alt") || "").trim();
      return alt ? `\n\n![${alt}](${abs(node.getAttribute("src") || "")})\n\n` : "";
    }
    case "LI":
      return `\n- ${text().replace(/\n+/g, " ")}`;
    case "SUMMARY":
      return `\n\n**${text()}**\n\n`;
    case "DT":
      return `\n\n**${text()}**\n`;
    case "DD":
      return `\n${text()}\n`;
    case "CAPTION":
      return "";
    case "TABLE": {
      const rows = [...node.querySelectorAll("tr")].map((tr) =>
        [...tr.children].map((td) => inline(td).replace(/\s*\n+\s*/g, " ").trim().replace(/\|/g, "/"))
      ).filter((r) => r.some(Boolean));
      if (!rows.length) return "";
      const width = Math.max(...rows.map((r) => r.length));
      const line = (r) => `| ${[...r, ...Array(width - r.length).fill("")].join(" | ")} |`;
      const head = node.querySelector("thead tr") ? rows.shift() : Array(width).fill("");
      return `\n\n${line(head)}\n| ${Array(width).fill("---").join(" | ")} |\n${rows.map(line).join("\n")}\n\n`;
    }
    case "SPAN":
      // A span styled as its own line (class "block") reads as a separate phrase.
      return /(^|\s)block(\s|$)/.test(node.getAttribute("class") || "") ? ` (${inline(node).trim()}) ` : inline(node);
    default:
      return BLOCK.has(tag) ? `\n\n${inline(node)}\n\n` : inline(node);
  }
}

function tidy(md) {
  return md
    .split("\n")
    .map((l) => l.replace(/[ \t]+/g, " ").replace(/ ([.,;:)])/g, "$1").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/^(- .*)\n\n(?=- )/gm, "$1\n")
    .trim();
}

const pages = [];
for (const path of paths) {
  const file = join(OUT, path, "index.html");
  if (!existsSync(file)) {
    console.error(`gen-ai-files: no built page for ${path}`);
    process.exitCode = 1;
    continue;
  }
  const doc = new JSDOM(readFileSync(file, "utf8")).window.document;
  const title = doc.querySelector("title")?.textContent?.trim() || path;
  const description = doc.querySelector('meta[name="description"]')?.getAttribute("content") || "";
  const main = doc.querySelector("main");
  if (!main) continue;
  main.querySelectorAll(DROP).forEach((n) => n.remove());
  // Remove "hidden" visual duplicates only when nothing shows them at any width.
  const body = tidy(render(main));
  const url = `${SITE}${path}`;
  const md = `# ${title}\n\nURL: ${url}\n${description ? `\n> ${description}\n` : ""}\n${body}\n`;
  mkdirSync(join(OUT, path), { recursive: true });
  writeFileSync(join(OUT, path, "index.md"), md);
  pages.push({ title, url, md });
}

const head = `# Kids Planet School, Kullu: full text of the website

> The main text of every page on ${SITE}, taken from the published pages. A short summary is at ${SITE}/llms.txt. Each page also has a Markdown copy at its address plus index.md.
`;
writeFileSync(join(OUT, "llms-full.txt"), head + pages.map((p) => `\n\n---\n\n${p.md}`).join(""));
console.log(`gen-ai-files: llms-full.txt and ${pages.length} Markdown mirrors written`);
