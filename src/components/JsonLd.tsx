import { jsonLdHtml } from "@/lib/metadata";

/** One <script type="application/ld+json"> block. "<" is escaped so no string can close the tag. */
export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(data) }} />;
}
