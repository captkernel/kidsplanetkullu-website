import type { Metadata } from "next";
import Link from "next/link";

import { pageMetadata, getFaqJsonLd, jsonLdHtml } from "@/lib/metadata";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { AdmissionsNotice } from "@/components/AdmissionsNotice";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/ui/Section";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { SCHOOL } from "@/lib/constants";
import { telHref, mailHref } from "@/lib/links";
import { PhoneText } from "@/components/PhoneText";
import {
  FEES,
  FEE_STATUS_SHORT,
  BOARD_LINE,
  BOARD_EXPANDED,
  BOARD_SHORT,
  PRESCHOOL_APPROACH,
  VISIT_LINE,
  VISIT_SHORT,
  WINTER_BREAK,
  WINTER_DATES,
  FEE_PARTS_TEXT,
  AGES,
  AGE_NOTE,
  SESSION_START,
  DOCUMENTS,
  TRANSPORT,
  ONE_SCHOOL_LINE,
} from "@/lib/admissionsFacts";

const PATH = "/admissions/faq/";
const ADDRESS = "Gurubehar, Dhalpur, Kullu, Himachal Pradesh 175101";

export const metadata: Metadata = pageMetadata({
  path: PATH,
  title: `Admissions FAQ ${SCHOOL.admissionsYear}`,
  description:
    "Admission ages, classes, board, fees and how to apply at Kids Planet School, Dhalpur, Kullu. Short answers first. Call 94180 23454.",
});

// Answer-first: `short` is the direct answer, `detail` the rest. The FAQPage JSON-LD uses
// `${short} ${detail}`, which is exactly the text shown, so markup always matches the page.
// FACTS RULE: every answer reuses a fact already on the site (admissionsFacts.ts, constants.ts,
// the apply page). Unknown facts (2027-28 fees, last date) are not guessed.
type Item = {
  id: string;
  q: string;
  short: string;
  detail: string;
  links?: { href: string; label: string; external?: boolean }[];
};

const ITEMS: Item[] = [
  {
    id: "classes",
    q: "Which classes does Kids Planet School have?",
    short: "Pre-Nursery to Class 8.",
    detail:
      "For the 2027-28 session the school takes children into Pre-Nursery, Nursery, LKG, UKG and Classes 1 to 8. Pre-Nursery reopens with the 2027-28 session.",
    links: [{ href: "/programs/", label: "What each stage learns" }],
  },
  {
    id: "after-ukg",
    q: "Can my child stay at Kids Planet after UKG?",
    short: "Yes. The school carries on from UKG into Class 1 and up to Class 8.",
    detail: ONE_SCHOOL_LINE,
    links: [{ href: "/preschool/", label: "The pre-school years" }],
  },
  {
    id: "age",
    q: "What age should my child be for Nursery, LKG, UKG or Class 1?",
    short:
      "Nursery 3 years, LKG 4 years, UKG 5 years and Class 1 6 years, completed on or before 30 September 2027. Pre-Nursery takes children from 2 years.",
    detail: `${AGE_NOTE} The rule applies to every school in Himachal Pradesh, private schools included.`,
  },
  {
    id: "open",
    q: "Are admissions open for 2027-28?",
    short: "Yes. Admissions for 2027-28 are open now, from Pre-Nursery to Class 8.",
    detail: `Apply online or call the office. ${VISIT_LINE}`,
    links: [{ href: "/admissions/apply/", label: "Apply online" }],
  },
  {
    id: "session",
    q: "When does the 2027-28 session begin?",
    short: SESSION_START,
    detail: "Admissions for the 2027-28 session are open now.",
  },
  {
    id: "board",
    q: "Which board does Kids Planet follow?",
    short: BOARD_LINE,
    detail: `${BOARD_EXPANDED} ${PRESCHOOL_APPROACH}`,
    links: [{ href: "/programs/", label: "What each stage learns" }],
  },
  {
    id: "medium",
    q: "What is the medium of instruction?",
    short: "English medium, from Pre-Nursery to Class 8.",
    detail:
      "Every class is taught in English. Hindi is taught as a subject, and Sanskrit is added from Class 6. Spoken English is timetabled for Classes 1 to 8.",
  },
  {
    // Parents search this in Hindi too ("स्कूल की टाइमिंग क्या है?").
    id: "timings",
    q: "What are the school timings?",
    short: `In term time, Classes 1 to 8 are Monday to Friday, 9:00 AM to 3:00 PM, and Pre-Nursery to UKG are ${SCHOOL.timings.preschool}. ${SCHOOL.timings.saturday}. ${SCHOOL.timings.sunday}.`,
    detail: WINTER_BREAK
      ? `${WINTER_DATES} The office still answers calls and WhatsApp messages during the break.`
      : "The office keeps the same hours, so call or visit during them.",
  },
  {
    id: "fees",
    q: "What are the fees?",
    short:
      FEES.length > 0
        ? `${FEE_STATUS_SHORT} Fees are paid in separate parts: registration, the annual charge and tuition per quarter.`
        : FEE_STATUS_SHORT,
    detail:
      FEES.length > 0
        ? `${FEE_PARTS_TEXT} Registration is paid once, by new admissions only. The full fee structure is on the fees page.`
        : "Call or visit and the office will walk you through the breakdown for your child's class.",
    links: [{ href: "/fees/", label: "See the full fee structure" }],
  },
  {
    id: "apply-fee",
    q: "Is there a fee to apply?",
    short: "No. Applying online or at the office is free.",
    detail: "The registration fee is paid once, only when your child joins.",
  },
  {
    id: "apply-online",
    q: "How do I apply online?",
    short:
      "Fill the application form at kidsplanetkullu.com/admissions/apply/. One short page is enough to send it; add the rest whenever it suits you.",
    detail:
      "Keep ready your child's date of birth, your mobile number, and photos of the birth certificate and your child if handy. The office then calls you to fix a visit. Bring the original documents on the visit; the seat is confirmed at the school office. You can check an application later at kidsplanetkullu.com/admissions/status/.",
    links: [
      { href: "/admissions/apply/", label: "Apply online" },
      { href: "/admissions/status/", label: "Check an application" },
    ],
  },
  {
    id: "walk-in",
    q: "Can I visit the school without an appointment?",
    short: WINTER_BREAK
      ? "Yes, from Sunday 10 January 2027. No appointment is needed."
      : "Yes. Walk in on any working day; no appointment is needed.",
    detail: WINTER_BREAK
      ? `The school office is closed till 8 January. ${WINTER_DATES} Call ${SCHOOL.phoneDisplay} or WhatsApp ${SCHOOL.whatsappDisplay} at any time during the break.`
      : `Office hours: ${SCHOOL.timings.weekday}. ${SCHOOL.timings.saturday}. If you prefer a fixed time, send the visit form on the admissions page and the office will confirm it.`,
    links: [{ href: "/admissions/#visit", label: "Book a visit" }],
  },
  {
    id: "documents",
    q: "Which documents will I need?",
    short: DOCUMENTS,
    detail:
      "A clear phone photo of each is enough to apply online. The school does not ask for Aadhaar, bank details or any fee online.",
  },
  {
    id: "transport",
    q: "Does the school have transport?",
    short: "Yes, school vans.",
    detail: TRANSPORT,
  },
  {
    id: "class-size",
    q: "How many children are there to each teacher?",
    short: "About 13 children to every teacher.",
    detail: "The school has 184 children and 14 teachers.",
  },
  {
    id: "since",
    q: "How long has the school been running?",
    short: "Since 2010.",
    detail: `Kids Planet School was established in 2010 by ${SCHOOL.founder} in Dhalpur, Kullu.`,
    links: [{ href: "/about/", label: "About the school" }],
  },
  {
    id: "where",
    q: "Where is the school?",
    short: `Kids Planet School, ${ADDRESS}.`,
    detail: "The school is in Gurubehar, a locality of Dhalpur in Kullu town.",
    links: [
      { href: SCHOOL.mapUrl, label: "Open in Google Maps", external: true },
      { href: "/contact/", label: "Directions" },
    ],
  },
  {
    id: "contact",
    q: "How do I contact the admissions office?",
    short: `Call ${SCHOOL.phoneDisplay}, or WhatsApp ${SCHOOL.whatsappDisplay}.`,
    detail: `Call during office hours; WhatsApp messages are welcome any time. You can also email ${SCHOOL.email}.`,
    links: [
      { href: mailHref, label: "Email the office", external: true },
    ],
  },
];

const FAQ_TEXT = ITEMS.map((i) => ({ q: i.q, a: `${i.short} ${i.detail}` }));

const linkCls = "font-semibold text-primary underline underline-offset-4";

export default function AdmissionsFaqPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(getFaqJsonLd(FAQ_TEXT, PATH)) }}
      />
      <PageHero
        eyebrow={`Admissions ${SCHOOL.admissionsYear}`}
        title={
          <>
            Admissions FAQ <span className="whitespace-nowrap">{SCHOOL.admissionsYear}:</span>{" "}
            <em className="italic text-primary">short answers first.</em>
          </>
        }
        intro="Kids Planet School in Dhalpur, Kullu is an English-medium school from Pre-Nursery to Class 8, open for 2027-28 admissions. Here is what parents ask most, each with the plain answer first."
      >
        <div className="flex flex-wrap gap-3">
          <Button href="/admissions/apply/" size="lg">
            Apply Online
          </Button>
          <Button href={telHref} external variant="secondary" size="lg">
            Call {SCHOOL.phoneDisplay}
          </Button>
        </div>
        <AdmissionsNotice className="mt-6 max-w-2xl" />
      </PageHero>
      <Breadcrumbs
        trail={[
          { name: "Admissions", path: "/admissions/" },
          { name: "Admissions FAQ", path: PATH },
        ]}
      />

      {/* At a glance: the facts AI assistants and hurried parents look for, as a table. */}
      <Section tone="canvas" className="!py-14 md:!py-20">
        <div className="grid gap-8 lg:grid-cols-2">
          <Card className="min-w-0 p-7 md:p-8">
            <Eyebrow>At a glance</Eyebrow>
            <table className="mt-5 w-full text-left text-sm">
              <tbody>
                {[
                  ["Classes", "Pre-Nursery to Class 8"],
                  ["Medium", "English"],
                  ["Admissions", `Open for ${SCHOOL.admissionsYear}`],
                  ["Fee to apply", "None"],
                  ["Board", BOARD_SHORT],
                  ["Visit", VISIT_SHORT],
                  ["Phone", SCHOOL.phoneDisplay],
                  ["WhatsApp", SCHOOL.whatsappDisplay],
                  ["Address", ADDRESS],
                ].map(([k, v]) => (
                  <tr key={k} className="border-b border-line/60">
                    <th scope="row" className="py-2.5 pr-4 align-top font-semibold text-ink">{k}</th>
                    <td className="py-2.5 text-ink-soft"><PhoneText text={v} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <Card className="min-w-0 p-7 md:p-8">
            <Eyebrow>Admission age</Eyebrow>
            <table className="mt-5 w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line text-ink-soft">
                  <th className="py-2 pr-4 font-semibold">Class</th>
                  <th className="py-2 font-semibold">Age</th>
                </tr>
              </thead>
              <tbody>
                {AGES.map(([cls, age]) => (
                  <tr key={cls} className="border-b border-line/60">
                    <td className="py-2.5 pr-4 font-medium text-ink">{cls}</td>
                    <td className="py-2.5 text-ink-soft">{age}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">{AGE_NOTE}</p>
          </Card>
        </div>

        <nav aria-label="Questions on this page" className="mt-10">
          <ul className="flex flex-wrap gap-2 text-sm">
            {ITEMS.map((i) => (
              <li key={i.id}>
                <a
                  href={`#${i.id}`}
                  className="inline-block rounded-full border border-line bg-surface px-3.5 py-1.5 text-ink-soft transition-colors hover:border-primary hover:text-primary"
                >
                  {i.q}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </Section>

      <Section tone="surface" className="!pt-14 md:!pt-20">
        <div className="mx-auto max-w-3xl divide-y divide-line border-y border-line">
          {ITEMS.map((i) => (
            <article key={i.id} id={i.id} className="scroll-mt-28 py-8">
              <h2 className="font-display text-2xl md:text-3xl">{i.q}</h2>
              <p className="mt-3 text-lg font-semibold leading-relaxed text-ink"><PhoneText text={i.short} /></p>
              <p className="mt-2 leading-relaxed text-ink-soft"><PhoneText text={i.detail} /></p>
              {i.links && (
                <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                  {i.links.map((l) =>
                    l.external ? (
                      <a
                        key={l.href}
                        href={l.href}
                        className={linkCls}
                        {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      >
                        {l.label}
                      </a>
                    ) : (
                      <Link key={l.href} href={l.href} className={linkCls}>
                        {l.label}
                      </Link>
                    )
                  )}
                </p>
              )}
            </article>
          ))}
        </div>

        <div className="mx-auto mt-12 max-w-3xl">
          <p className="font-display text-2xl">Still have a question?</p>
          <p className="mt-3 leading-relaxed text-ink-soft">
            <PhoneText text={`Call ${SCHOOL.phoneDisplay} or WhatsApp ${SCHOOL.whatsappDisplay}, and the office will help.`} />
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button href="/admissions/" size="md">
              Admissions page
            </Button>
          </div>
        </div>
      </Section>
    </>
  );
}
