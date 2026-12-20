// Writes src/data/page-dates.json: for each sitemap page, the date its content last changed, for
// the sitemap's <lastmod>. A page's date is the newest of its source files, each taken from the
// last git commit that touched it, or (website-v2 is mostly untracked in the KidsPlanet repo)
// the file's modified time. Never the build time.
//
// Run locally before a build; scripts/publish.ps1 does it on every publish. The JSON is copied to
// the deploy repo, where a fresh CI checkout has neither history nor real file times.
//   node scripts/page-dates.mjs
import { execFileSync } from "node:child_process";
import { statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

const FACTS = "src/lib/admissionsFacts.ts";
const CONST = "src/lib/constants.ts";
// Keep in step with PATHS in src/app/sitemap.ts.
export const SOURCES = {
  "/": ["src/app/page.tsx", CONST, FACTS, "src/content/announcements.json"],
  "/about/": ["src/app/about/page.tsx", CONST],
  "/programs/": ["src/app/programs/page.tsx", "src/content/programs.json"],
  "/preschool/": ["src/app/preschool/page.tsx", FACTS, "src/content/programs.json"],
  "/admissions/": ["src/app/admissions/page.tsx", FACTS],
  "/admissions/faq/": ["src/app/admissions/faq/page.tsx", FACTS],
  "/admissions/apply/": ["src/app/admissions/apply/page.tsx", FACTS],
  "/fees/": ["src/app/fees/page.tsx", FACTS],
  "/photos/": ["src/app/photos/page.tsx"],
  "/careers/": ["src/app/careers/page.tsx"],
  "/faculty/": ["src/app/faculty/page.tsx", "src/data/faculty.generated.json"],
  "/contact/": ["src/app/contact/page.tsx", CONST],
  "/privacy/": ["src/app/privacy/page.tsx"],
};

function fileDate(rel) {
  const abs = join(ROOT, rel);
  try {
    // Uncommitted edits are newer than the last commit, so take whichever is later.
    const git = execFileSync("git", ["log", "-1", "--format=%cI", "--", rel], { cwd: ROOT, encoding: "utf8" }).trim();
    const mtime = statSync(abs).mtime;
    const dirty = execFileSync("git", ["status", "--porcelain", "--", rel], { cwd: ROOT, encoding: "utf8" }).trim();
    if (git && !dirty) return new Date(git);
    return mtime;
  } catch {
    try {
      return statSync(abs).mtime;
    } catch {
      return null;
    }
  }
}

const out = {};
for (const [path, files] of Object.entries(SOURCES)) {
  const dates = files.map(fileDate).filter(Boolean);
  if (dates.length) out[path] = new Date(Math.max(...dates.map((d) => d.getTime()))).toISOString().slice(0, 10);
}
writeFileSync(join(ROOT, "src/data/page-dates.json"), JSON.stringify(out, null, 2) + "\n");
console.log(`page-dates: ${Object.keys(out).length} pages`);
