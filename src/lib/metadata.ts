import type { Metadata } from "next";
import { SCHOOL } from "./constants";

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
      siteName: SCHOOL.name,
      title,
      description,
      url: path,
      locale: "en_IN",
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: SCHOOL.name }],
    },
  };
}

// Structured data for the homepage only. Follows Google's local-business and organization
// docs (see SEO_RESEARCH.md §2.4). Deliberately NOT included:
//   - aggregateRating: self-serving / copied from JustDial = against Google's review policy
//   - opening hours: Google Business Profile asks schools not to list hours
//   - HowTo / BreadcrumbList: no rich result for a site like this
// FAQPage lives on /admissions/faq/ only (getFaqJsonLd below), built from the same strings the
// page shows, so markup and visible text cannot drift.
export function getSchoolJsonLd() {
  return [
    {
      "@context": "https://schema.org",
      "@type": ["School", "Preschool", "ElementarySchool", "LocalBusiness"],
      "@id": `${SITE_URL}/#school`,
      name: "Kids Planet School",
      alternateName: ["Kids Planet", "Kids Planet Kullu", "Kids Planet School Kullu"],
      description: SCHOOL.description,
      // AI assistants confuse us with unrelated "Kids Planet" nurseries elsewhere; say which one we are.
      disambiguatingDescription:
        "English-medium school for Pre-Nursery to Class 8 in Gurubehar, Dhalpur, Kullu, Himachal Pradesh, India, founded in 2010.",
      slogan: SCHOOL.motto,
      // Medium of instruction. knowsLanguage is valid on Organization (so on School/Preschool/ElementarySchool);
      // inLanguage is not, so it is only set on the WebSite and FAQPage (CreativeWork) below.
      knowsLanguage: { "@type": "Language", name: "English", alternateName: "en" },
      identifier: { "@type": "PropertyValue", propertyID: "UDISE", value: "02040201127" },
      numberOfEmployees: { "@type": "QuantitativeValue", value: 14, description: "teachers" },
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/kp-logo.png`,
      image: [`${SITE_URL}/og-image.png`, `${SITE_URL}/images/campus/building-exterior.jpg`],
      telephone: SCHOOL.phone,
      email: SCHOOL.email,
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "admissions",
        telephone: SCHOOL.phone,
        email: SCHOOL.email,
        areaServed: "IN",
        availableLanguage: "English",
      },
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
        // From the school's Google Maps listing (Plus Code X436+QPP).
        latitude: 31.9534124,
        longitude: 77.1097378,
      },
      hasMap: SCHOOL.mapUrl,
      areaServed: [
        { "@type": "City", name: "Kullu" },
        { "@type": "Place", name: "Kullu Valley" },
      ],
      foundingDate: "2010",
      founder: { "@type": "Person", name: SCHOOL.founder },
      sameAs: [SCHOOL.social.facebook, SCHOOL.social.instagram, SCHOOL.justdial, SCHOOL.mapUrl],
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
  ];
}

/** FAQPage markup for /admissions/faq/. `items` must be the exact question/answer strings the page renders. */
export function getFaqJsonLd(items: { q: string; a: string }[], path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${SITE_URL}${path}#faq`,
    url: `${SITE_URL}${path}`,
    inLanguage: "en-IN",
    about: { "@id": `${SITE_URL}/#school` },
    mainEntity: items.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

/** JSON for a <script type="application/ld+json">, with "<" escaped so no string can close the tag. */
export const jsonLdHtml = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
