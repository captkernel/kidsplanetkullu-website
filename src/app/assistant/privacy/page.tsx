import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/ui/Section";
import { SCHOOL } from "@/lib/constants";
import { mailHref, telHref } from "@/lib/links";

// Privacy policy of the "KP Assistant" Google app. Keep it true to the code: scopes in
// sms-inbox/assistant/gmail_auth.mjs and website-analytics/dashboard/gsc_auth.mjs, working copies
// kept KEEP_RUNS_DAYS (14) in digest.mjs. Update this page before adding any other Google permission.
export const metadata: Metadata = {
  ...pageMetadata({
    path: "/assistant/privacy/",
    title: "KP Assistant privacy policy",
    description: "What Google account data KP Assistant, the office tool of Kids Planet School, Kullu, reads, why, where it is kept and how to remove access.",
  }),
  robots: { index: false, follow: true },
};

const ROWS: [string, string][] = [
  ["Who uses it", "Only Kids Planet School, with Google accounts belonging to the school's management and office. It is not offered to parents or the public."],
  ["What it reads", "With the account holder's permission: messages and attachments in the office Gmail account, and search figures for kidsplanetkullu.com in Google Search Console (searches, pages, clicks and positions, which do not identify anyone)."],
  ["What it sends", "Email from the office Gmail account: summaries and reports to the Principal. It cannot delete or change mail."],
  ["Why", "Only to prepare those summaries and reports for the school. Google data is never sold, never used for advertising, and never used by us to build or train AI models."],
  ["Who else handles it", "To write the summary, the text of new office mail, and some attachments, are processed by Claude, an AI service run by Anthropic. Google data is not shared with anyone else, unless the law requires it."],
  ["Where it is kept", "On the school's own computer, which only the school's management can use. The working copies of mail made for a summary are deleted after about 14 days. The summaries stay in the Principal's mailbox, and search figures are kept for comparison from year to year."],
  ["Removing access", "The account holder can stop access at any time at myaccount.google.com/connections, by removing KP Assistant. To have anything already kept deleted, write to or call the school and we will do it within seven working days."],
];

export default function AssistantPrivacyPage() {
  return (
    <>
      <PageHero
        eyebrow="KP Assistant"
        title="Privacy policy"
        intro="How KP Assistant, the office tool of Kids Planet School, Kullu, handles data from Google accounts."
      />
      <Breadcrumbs trail={[{ name: "KP Assistant", path: "/assistant/" }, { name: "Privacy policy", path: "/assistant/privacy/" }]} />
      <Section tone="canvas" className="!py-12 md:!py-16">
        <dl className="max-w-3xl divide-y divide-line">
          {ROWS.map(([k, v]) => (
            <div key={k} className="grid gap-2 py-6 md:grid-cols-[14rem_1fr] md:gap-8">
              <dt className="font-display text-xl text-primary">{k}</dt>
              <dd className="leading-relaxed text-ink-soft">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-8 max-w-3xl leading-relaxed text-ink-soft">
          KP Assistant&rsquo;s use and transfer of information received from Google APIs adheres to the{" "}
          <a href="https://developers.google.com/terms/api-services-user-data-policy" className="font-semibold text-primary">
            Google API Services User Data Policy
          </a>
          , including the Limited Use requirements.
        </p>
        <p className="mt-6 max-w-3xl leading-relaxed text-ink">
          Questions: call <a href={telHref} className="font-semibold text-primary">{SCHOOL.phoneDisplay}</a> or write to{" "}
          <a href={mailHref} className="font-semibold text-primary">{SCHOOL.email}</a>.
        </p>
        <p className="mt-4 text-sm text-ink-soft">{SCHOOL.address}. Last updated 29 December 2026.</p>
      </Section>
    </>
  );
}
