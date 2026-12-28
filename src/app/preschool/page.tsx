import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";

import { pageMetadata, webPageJsonLd } from "@/lib/metadata";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { AdmissionsNotice } from "@/components/AdmissionsNotice";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/ui/Section";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { SCHOOL } from "@/lib/constants";
import { telHref, whatsappHref } from "@/lib/links";
import { PhoneText } from "@/components/PhoneText";
import {
  FEES,
  FEE_STATUS_SHORT,
  PRESCHOOL_APPROACH,
  VISIT_LINE,
  VISIT_SHORT,
  WINTER_BREAK,
  inr,
  annualText,
  AGES,
  AGE_NOTE,
  SESSION_START,
  ONE_SCHOOL_LINE,
} from "@/lib/admissionsFacts";
import programs from "@/content/programs.json";

// Answer-first page for "play school / pre-school in Kullu" questions, written so a parent or an
// AI assistant can lift any single sentence and have it be true on its own.
// FACTS RULE: numbers only from marketing/01-strategy/CLAIMS-SHEET.md, admissionsFacts.ts and
// programs.json. No exam board, no superlatives, Pre-Nursery "reopens" (never "new").

const PATH = "/preschool/";
const ADDRESS = "Gurubehar, Dhalpur, Kullu, Himachal Pradesh 175101";

const DESCRIPTION =
  "Pre-Nursery, Nursery, LKG and UKG at Kids Planet School, Gurubehar, Dhalpur, Kullu. English medium since 2010, about 13 children to every teacher. Call 94180 23454.";
export const metadata: Metadata = pageMetadata({
  path: PATH,
  title: "Pre-school in Kullu: Pre-Nursery to UKG",
  description: DESCRIPTION,
});

const STAGE_IDS = ["pre-nursery", "nursery", "lkg", "ukg"];
const stages = (programs as { id: string; name: string; ageRange: string; description: string; highlights: string[] }[]).filter(
  (p) => STAGE_IDS.includes(p.id)
);
const kgFee = FEES.find((f) => /Pre-Nursery/.test(f.stage));
const preAges = AGES.filter(([cls]) => /Nursery|LKG|UKG/.test(cls));

const CHECKLIST = [
  {
    q: "Visit while classes are running",
    a: `Look at how teachers speak to the youngest children, how a crying child is settled, and whether the rooms are clean and bright. ${
      WINTER_BREAK
        ? "Kids Planet's pre-school classes are on winter break until Monday 8 March 2027, and visitors are welcome from Sunday 10 January 2027."
        : "At Kids Planet you can walk in on any working day, with no appointment."
    }`,
  },
  {
    q: "Ask how many children there are for each teacher",
    a: "Small numbers matter most at two, three and four. Kids Planet has 184 children and 14 teachers, about 13 children to every teacher.",
  },
  {
    q: "Check the admission age",
    a: "In Himachal Pradesh the age is counted on 30 September of the admission year: Nursery 3+, LKG 4+, UKG 5+, Class 1 6+. Kids Planet takes Pre-Nursery from 2 years.",
  },
  {
    q: "Ask what happens after UKG",
    a: "Many pre-schools stop at UKG, so the child changes school at six. Kids Planet carries on to Class 8 on the same campus, so the move into Class 1 is not a move at all.",
  },
  {
    q: "Ask what the day is made of",
    a: "At this age children learn through play, song, story and making things. Look for a steady routine, outdoor time and early reading and numbers without pressure.",
  },
];

const linkCls = "font-semibold text-primary underline decoration-primary/30 underline-offset-4 hover:decoration-primary";

export default function PreschoolPage() {
  return (
    <>
      <JsonLd data={webPageJsonLd({ path: PATH, name: "Pre-school in Kullu: Pre-Nursery to UKG | Kids Planet School, Kullu", description: DESCRIPTION })} />
      <PageHero
        eyebrow="Pre-school in Kullu"
        title={
          <>
            Pre-school in Kullu, <em className="italic text-primary">with a whole school behind it.</em>
          </>
        }
        intro="Kids Planet School in Gurubehar, Dhalpur runs Pre-Nursery, Nursery, LKG and UKG, and carries on to Class 8. English medium since 2010, with about 13 children to every teacher. Admissions for 2027-28 are open."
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
      <Breadcrumbs trail={[{ name: "Pre-school", path: PATH }]} />

      <Section tone="canvas" className="!py-14 md:!py-20">
        <div className="grid gap-8 lg:grid-cols-2">
          <Card className="min-w-0 p-7 md:p-8">
            <Eyebrow>At a glance</Eyebrow>
            <table className="mt-5 w-full text-left text-sm">
              <tbody>
                {[
                  ["Classes", "Pre-Nursery, Nursery, LKG, UKG, then Classes 1 to 8"],
                  ["Medium", "English"],
                  ["Teachers", "14 teachers for 184 children, about 13 to every teacher"],
                  ["Since", String(SCHOOL.founded)],
                  ["Pre-Nursery", "From 2 years. Reopens with the 2027-28 session"],
                  ["Session", SESSION_START],
                  ["Timings", SCHOOL.timings.preschool],
                  ["Approach", PRESCHOOL_APPROACH],
                  ...(kgFee
                    ? [["Fees", `Pre-Nursery to UKG: tuition ${inr(kgFee.quarter)} a quarter, annual charge ${annualText(kgFee.annual)} (paid in two halves), one-time registration ${inr(kgFee.admission)} for new admissions. ${FEE_STATUS_SHORT}`]]
                    : []),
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
                {preAges.map(([cls, age]) => (
                  <tr key={cls} className="border-b border-line/60">
                    <td className="py-2.5 pr-4 font-medium text-ink">{cls}</td>
                    <td className="py-2.5 text-ink-soft">{age}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">{AGE_NOTE}</p>
            <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
              <Link href="/fees/" className={linkCls}>
                Full fee structure
              </Link>
              <Link href="/admissions/faq/" className={linkCls}>
                All admissions questions, answered
              </Link>
            </p>
          </Card>
        </div>
      </Section>

      <Section tone="surface" className="!py-14 md:!py-20">
        <div className="mx-auto max-w-3xl">
          <Eyebrow>The four pre-school years</Eyebrow>
          <h2 className="mt-3 font-display text-3xl md:text-4xl">From a first day at two to Class 1 at six.</h2>
          <p className="mt-4 text-lg leading-relaxed text-ink-soft">{ONE_SCHOOL_LINE}</p>
          <div className="mt-8 divide-y divide-line border-y border-line">
            {stages.map((s) => (
              <article key={s.id} id={s.id} className="scroll-mt-28 py-7">
                <h3 className="font-display text-2xl">
                  {s.name} <span className="text-base font-normal text-ink-soft">· {s.ageRange.replace(/\s*[—–]\s*/g, " to ")}</span>
                </h3>
                <p className="mt-2 leading-relaxed text-ink-soft">{s.description}</p>
                <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-ink">
                  {s.highlights.map((h) => (
                    <li key={h} className="flex items-center gap-1.5">
                      <Check className="h-4 w-4 text-primary" aria-hidden /> {h}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <p className="mt-6 text-sm">
            <Link href="/programs/#early-years" className={linkCls}>
              How the early years lead into primary school
            </Link>
          </p>
        </div>
      </Section>

      <Section tone="canvas" className="!py-14 md:!py-20">
        <div className="mx-auto max-w-3xl">
          <Eyebrow>Choosing a pre-school in Kullu</Eyebrow>
          <h2 className="mt-3 font-display text-3xl md:text-4xl">Five things worth checking, at any school.</h2>
          <ol className="mt-8 space-y-6">
            {CHECKLIST.map((c, i) => (
              <li key={c.q} className="flex gap-4">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-semibold text-ink">{c.q}</h3>
                  <p className="mt-1 leading-relaxed text-ink-soft">{c.a}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-12">
            <p className="font-display text-2xl">Come and see a class.</p>
            <p className="mt-3 leading-relaxed text-ink-soft">
              {VISIT_LINE}{" "}
              <PhoneText text={`Call ${SCHOOL.phoneDisplay} or WhatsApp ${SCHOOL.whatsappDisplay} and the office will help.`} />
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button href="/admissions/apply/" size="md">
                Apply Online
              </Button>
              <Button href={whatsappHref("Hello, I would like to know about pre-school admission at Kids Planet.")} external variant="secondary" size="md">
                WhatsApp us
              </Button>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
