import type { Metadata } from "next";
import { SCHOOL } from "./constants";
import { BOARD_LINE, BOARD_EXPANDED } from "./admissionsFacts";

export const SITE_URL = "https://kidsplanetkullu.com";

/**
 * Per-page metadata with a self-referencing canonical and matching og:url.
 * `path` uses the site's trailing-slash form ("/about/"). Without this every page
 * inherited the root layout's canonical and told Google it was a copy of the homepage.
 */
export function pageMetadata({
  path,
  title,
  description,
}: {
  path: string;
  title: string;
  description: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: "Kids Planet School, Kullu",
      title,
      description,
      url: path,
      locale: "en_IN",
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Kids Planet School crest, Dhalpur, Kullu: Explore & Excel, since 2010" }],
    },
  };
}

// Structured data for the homepage only. Follows Google's local-business and organization
// docs (see SEO_RESEARCH.md §2.4). Deliberately NOT included:
//   - aggregateRating: self-serving / copied from JustDial = against Google's review policy
//   - opening hours: Google Business Profile asks schools not to list hours
//   - HowTo: no rich result for a site like this
// Every inner page adds its own WebPage-type node (webPageJsonLd) and a BreadcrumbList that matches
// the visible breadcrumb (components/Breadcrumbs.tsx), all tied to #website and #school.
// FAQPage lives on /admissions/faq/ only (getFaqJsonLd below), built from the same strings the
// page shows, so markup and visible text cannot drift.
export function getSchoolJsonLd() {
  return [
    {
      "@context": "https://schema.org",
      "@type": ["School", "Preschool", "ElementarySchool", "MiddleSchool"],
      "@id": `${SITE_URL}/#school`,
      name: "Kids Planet School",
      alternateName: ["Kids Planet School, Kullu", "Kids Planet School Dhalpur", "Kids Planet Kullu", "Kids Planet School Kullu", "Kids Planet"],
      // The founder description is kept word for word; the board line is added after it.
      description: `${SCHOOL.description} ${BOARD_LINE} ${BOARD_EXPANDED}`,
      // AI assistants confuse us with unrelated "Kids Planet" nurseries elsewhere; say which one we are.
      disambiguatingDescription:
        "English-medium school in Gurubehar, Dhalpur, Kullu, Himachal Pradesh, India, Pre-Nursery to Class 8, founded 2010; not connected with other schools or nurseries named Kids Planet.",
      slogan: SCHOOL.motto,
      // Medium of instruction. knowsLanguage is valid on Organization (so on School/Preschool/ElementarySchool);
      // inLanguage is not, so it is only set on the WebSite and FAQPage (CreativeWork) below.
      knowsLanguage: { "@type": "Language", name: "English", alternateName: "en" },
      identifier: { "@type": "PropertyValue", propertyID: "UDISE", value: "02040201127" },
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/kp-logo.png`,
      image: [`${SITE_URL}/og-image.png`, `${SITE_URL}/images/campus/building-exterior.jpg`],
      telephone: SCHOOL.phone,
      email: SCHOOL.email,
      contactPoint: [
        {
          "@type": "ContactPoint",
          contactType: "admissions",
          telephone: SCHOOL.phone,
          email: SCHOOL.email,
          areaServed: "IN",
          availableLanguage: "English",
        },
        {
          // WhatsApp has its own number since 20 Dec 2026; calls stay on SCHOOL.phone.
          "@type": "ContactPoint",
          contactType: "admissions WhatsApp",
          telephone: `+${SCHOOL.whatsapp}`,
          url: `https://wa.me/${SCHOOL.whatsapp}`,
          areaServed: "IN",
          availableLanguage: "English",
        },
      ],
      address: {
        "@type": "PostalAddress",
        streetAddress: "Gurubehar, Dhalpur",
        addressLocality: "Kullu",
        addressRegion: "Himachal Pradesh",
        postalCode: "175101",
        addressCountry: "IN",
      },
      geo: {
        "@type": "GeoCoordinates",
        // The verified Google Business Profile pin (plus code X434+CWR), checked 20 Dec 2026.
        latitude: 31.9536711,
        longitude: 77.1071943,
      },
      hasMap: SCHOOL.mapUrl,
      areaServed: [
        { "@type": "City", name: "Kullu" },
        { "@type": "Place", name: "Kullu Valley" },
      ],
      foundingDate: "2010",
      founder: { "@type": "Person", name: SCHOOL.founder },
      sameAs: [SCHOOL.social.facebook, SCHOOL.social.instagram, SCHOOL.social.linkedin, SCHOOL.justdial, SCHOOL.schoolspedia, SCHOOL.mapUrl],
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "Kids Planet School",
      alternateName: "Kids Planet Kullu",
      url: `${SITE_URL}/`,
      inLanguage: "en-IN",
      publisher: { "@id": `${SITE_URL}/#school` },
    },
    webPageJsonLd({
      path: "/",
      name: "Kids Planet School Kullu | English-Medium School in Dhalpur",
      description: SCHOOL.description,
    }),
  ];
}

export type PageType = "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage";

/**
 * A WebPage-type node for one page, tied to the site (#website) and the school (#school).
 * `path` is the trailing-slash form ("/fees/"). Inner pages also point at their BreadcrumbList.
 */
export function webPageJsonLd({
  path,
  name,
  description,
  type = "WebPage",
  extra = {},
}: {
  path: string;
  name: string;
  description: string;
  type?: PageType;
  extra?: Record<string, unknown>;
}) {
  return {
    "@context": "https://schema.org",
    "@type": type,
    "@id": `${SITE_URL}${path}#webpage`,
    url: `${SITE_URL}${path}`,
    name,
    description,
    inLanguage: "en-IN",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": `${SITE_URL}/#school` },
    ...(path !== "/" ? { breadcrumb: { "@id": `${SITE_URL}${path}#breadcrumb` } } : {}),
    ...extra,
  };
}

export type Crumb = { name: string; path: string };

/** BreadcrumbList for a page. `trail` excludes Home, which is always first. */
export function breadcrumbJsonLd(trail: Crumb[]) {
  const all: Crumb[] = [{ name: "Home", path: "/" }, ...trail];
  const here = all[all.length - 1].path;
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "@id": `${SITE_URL}${here}#breadcrumb`,
    itemListElement: all.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: `${SITE_URL}${c.path}`,
    })),
  };
}

/** FAQPage markup for /admissions/faq/. `items` must be the exact question/answer strings the page renders. */
export function getFaqJsonLd(items: { q: string; a: string }[], path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${SITE_URL}${path}#faq`,
    url: `${SITE_URL}${path}`,
    inLanguage: "en-IN",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": `${SITE_URL}/#school` },
    breadcrumb: { "@id": `${SITE_URL}${path}#breadcrumb` },
    mainEntity: items.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

/** JSON for a <script type="application/ld+json">, with "<" escaped so no string can close the tag. */
export const jsonLdHtml = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
