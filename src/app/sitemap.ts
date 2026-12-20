import type { MetadataRoute } from "next";
import pageDates from "@/data/page-dates.json";

// Required for `output: export` in Next 16. Paths use the trailing slash the site serves
// (trailingSlash: true), so sitemap URLs never hit a 301. No priority/changefreq: Google ignores
// them. lastModified is the date each page's SOURCE last changed (git commit, or file time),
// written by scripts/page-dates.mjs before each publish; never the build time.
// Kept out on purpose: /parent/, /admissions/status/, /links/, /go/*, redirect stubs, .md mirrors.
export const dynamic = "force-static";

const BASE = "https://kidsplanetkullu.com";
// Keep in step with SOURCES in scripts/page-dates.mjs.
const PATHS = [
  "/",
  "/about/",
  "/programs/",
  "/preschool/",
  "/admissions/",
  "/admissions/faq/",
  "/admissions/apply/",
  "/fees/",
  "/photos/",
  "/careers/",
  "/faculty/",
  "/contact/",
  "/privacy/",
];

const dates = pageDates as Record<string, string>;

export default function sitemap(): MetadataRoute.Sitemap {
  return PATHS.map((path) => ({
    url: `${BASE}${path}`,
    ...(dates[path] ? { lastModified: dates[path] } : {}),
  }));
}
