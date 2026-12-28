import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/metadata";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/ui/Section";
import { SCHOOL } from "@/lib/constants";
import { mailHref } from "@/lib/links";

// Home page of the school's own Google app, "KP Assistant" (Google Cloud project kp-assistant).
// Google asks every published app for a home page and a privacy page on a domain the owner holds.
// Not for parents: noindex, and kept out of the sitemap and the menus.
export const metadata: Metadata = {
  ...pageMetadata({
    path: "/assistant/",
    title: "KP Assistant",
    description: "KP Assistant is the office tool of Kids Planet School, Kullu. It is used only by the school's own staff.",
  }),
  robots: { index: false, follow: true },
};

const ROWS: [string, string][] = [
  ["Office mail", "Reads new mail in the school office's own Gmail account and prepares a short summary for the Principal, so that nothing important is missed."],
  ["Reports", "Sends that summary, and the school's weekly website report, from the same office account."],
  ["Website searches", "Reads Google Search Console for kidsplanetkullu.com, to show which searches bring people to the school's website. It cannot change anything there."],
];

export default function AssistantPage() {
  return (
    <>
      <PageHero
        eyebrow="Office tool"
        title="KP Assistant"
        intro="A small tool that Kids Planet School, Kullu built for its own office. It is used only by the school, with the school's own Google accounts."
      />
      <Breadcrumbs trail={[{ name: "KP Assistant", path: "/assistant/" }]} />
      <Section tone="canvas" className="!py-12 md:!py-16">
        <h2 className="font-display text-2xl text-primary">What it does</h2>
        <dl className="mt-2 max-w-3xl divide-y divide-line">
          {ROWS.map(([k, v]) => (
            <div key={k} className="grid gap-2 py-5 md:grid-cols-[14rem_1fr] md:gap-8">
              <dt className="font-semibold text-ink">{k}</dt>
              <dd className="leading-relaxed text-ink-soft">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-8 max-w-3xl leading-relaxed text-ink-soft">
          Parents and visitors never need to sign in to KP Assistant. If you are looking for your child&rsquo;s
          application or updates, please use the <Link href="/parent/" className="font-semibold text-primary">parent area</Link>.
        </p>
        <p className="mt-4 max-w-3xl leading-relaxed text-ink-soft">
          How it handles Google account data:{" "}
          <Link href="/assistant/privacy/" className="font-semibold text-primary">KP Assistant privacy policy</Link>.
          Questions: <a href={mailHref} className="font-semibold text-primary">{SCHOOL.email}</a>.
        </p>
      </Section>
    </>
  );
}
