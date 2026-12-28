import type { Metadata } from "next";
import { pageMetadata, webPageJsonLd } from "@/lib/metadata";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { AdmissionsNotice } from "@/components/AdmissionsNotice";
import Link from "next/link";
import { Phone, CalendarDays, FileCheck, ShieldCheck } from "lucide-react";

import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/ui/Section";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Card } from "@/components/ui/Card";
import { FadeIn } from "@/components/ui/FadeIn";
import { Button } from "@/components/ui/Button";
import { Constellation } from "@/components/Constellation";
import { InquiryForm } from "@/components/InquiryForm";
import { SCHOOL } from "@/lib/constants";
import { telHref } from "@/lib/links";
import { PhoneText } from "@/components/PhoneText";
import { Picture } from "@/components/ui/Picture";

const DESCRIPTION =
  "Admissions open for 2027-28 at Kids Planet School, Dhalpur, Kullu. Pre-Nursery 2+, Nursery 3+, LKG 4+, UKG 5+, Class 1 6+. Call 94180 23454.";
export const metadata: Metadata = pageMetadata({
  path: "/admissions/",
  title: "Admissions 2027-28",
  description: DESCRIPTION,
});

import {
  FEES,
  FEES_SESSION,
  FEE_STATUS,
  FEE_STATUS_SHORT,
  FEE_NOTE,
  SIBLING_NOTE,
  FEE_PARTS_TEXT,
  VISIT_LINE,
  inr,
  annualText,
  AGES,
  AGE_NOTE,
  SESSION_START,
  DOCUMENTS,
  TRANSPORT,
} from "@/lib/admissionsFacts";

const STEPS = [
  {
    n: "01",
    icon: Phone,
    title: "Enquire",
    body: "Call, message on WhatsApp, or send the short form below. We reply within one working day with next steps.",
  },
  {
    n: "02",
    icon: CalendarDays,
    title: "Visit",
    body: "Come to the campus, tour the classrooms, watch a class in session, and ask us anything about the fit for your child.",
  },
  {
    n: "03",
    icon: FileCheck,
    title: "Apply",
    body: "Fill the application on your phone or at the office, with the documents, and the seat is confirmed at the school.",
    link: { href: "/admissions/apply/", label: "Apply online" },
  },
];

// Questions parents ask before they call. Every answer reuses a fact already shown on
// this page or the homepage, so nothing here is new policy. Plain <details>, no script.
const FAQ: { q: string; a: string }[] = [
  {
    q: "What age should my child be for Nursery, LKG, UKG or Class 1?",
    a: `Nursery 3 years completed, LKG 4, UKG 5 and Class 1 6, counted on 30 September 2027 as the Himachal Education Department requires. Pre-Nursery takes children from 2 years.`,
  },
  {
    q: "When does the 2027-28 session begin?",
    a: SESSION_START,
  },
  {
    q: "What are the fees?",
    a:
      FEES.length > 0
        ? `${FEE_STATUS_SHORT} ${FEE_PARTS_TEXT} The full fee structure is at kidsplanetkullu.com/fees/.`
        : "Fees are set by stage. Call or visit and the office will walk you through the breakdown for your child's class.",
  },
  {
    q: "Is there a fee to apply?",
    a: "No. Applying online or at the office is free. The registration fee is paid once, only when your child joins.",
  },
  {
    q: "Do I need an appointment to see the school?",
    a: `${VISIT_LINE} You can also send the form below with a time that suits you and the office will confirm it.`,
  },
  {
    q: "Which documents will I need?",
    a: `${DOCUMENTS} A clear phone photo of each is fine.`,
  },
  {
    q: "Does the school have transport?",
    a: TRANSPORT,
  },
  {
    q: "What is the medium of teaching?",
    a: "English, from Pre-Nursery to Class 8.",
  },
];

export default function AdmissionsPage() {
  return (
    <>
      <JsonLd data={webPageJsonLd({ path: "/admissions/", name: "Admissions 2027-28 | Kids Planet School, Kullu", description: DESCRIPTION })} />
      <PageHero
        eyebrow={`Admissions open for the ${SCHOOL.admissionsSession} session`}
        title={
          <>
            A seat at Kids Planet is a{" "}
            <em className="italic text-primary">short conversation away.</em>
          </>
        }
        intro="We are open for admissions for the 2027 to 2028 session, Pre-Nursery through Class 8. Enquire, visit the campus, and apply. The clearest first step is always to walk the campus and meet a teacher."
      >
        <div className="flex flex-wrap gap-3">
          <Button href="/admissions/apply/" size="lg">
            Apply Online
          </Button>
          <Button href="#visit" variant="secondary" size="lg">
            Book a Visit
          </Button>
          <Button href={telHref} external variant="secondary" size="lg">
            Call {SCHOOL.phoneDisplay}
          </Button>
        </div>
        <AdmissionsNotice className="mt-6 max-w-2xl" />
      </PageHero>
      <Breadcrumbs trail={[{ name: "Admissions", path: "/admissions/" }]} />

      {/* Steps: Enquire, Visit, Apply. Editorial stagger so the row is not a
          flat three-equal trio. */}
      <Section tone="canvas" id="how-it-works">
        <div className="max-w-2xl">
          <Eyebrow star>How it works</Eyebrow>
          <h2 className="mt-4 font-display text-3xl md:text-5xl">
            Three simple steps to a seat.
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-ink-soft">
            Admissions for the {SCHOOL.admissionsSession} session move through
            three steps: Enquire, Visit, and Apply. Start with whichever suits
            you: a phone call, a walk around the campus, or the short online
            form. We keep it human, and we walk each family through it in turn.
          </p>
        </div>
        <ol className="mt-12 grid gap-5 md:grid-cols-3">
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            return (
              <FadeIn as="li" key={s.n} delay={i * 80} className={i === 1 ? "md:mt-10" : ""}>
                <Card hover className="relative flex h-full flex-col p-7">
                  <span
                    aria-hidden
                    className="absolute right-6 top-6 text-gold/70"
                    style={{ lineHeight: 1 }}
                  >
                    ✦
                  </span>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-primary/8 text-primary">
                      <Icon strokeWidth={1.75} size={20} />
                    </span>
                    <span className="font-display text-2xl text-primary/70">{s.n}</span>
                  </div>
                  <h3 className="mt-5 font-display text-2xl">{s.title}</h3>
                  <p className="mt-2 leading-relaxed text-ink-soft">{s.body}</p>
                  {"link" in s && s.link && (
                    <Link
                      href={s.link.href}
                      className="mt-4 font-semibold text-primary underline underline-offset-4"
                    >
                      {s.link.label}
                    </Link>
                  )}
                </Card>
              </FadeIn>
            );
          })}
        </ol>
      </Section>

      {/* Safe hands reassurance. A short, warm nod for hill-town parents,
          alongside a real campus photo. Asymmetric, not a card trio. */}
      <Section tone="surface">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_1fr]">
          <FadeIn className="relative">
            <div className="overflow-hidden rounded-2xl border border-line shadow-[var(--shadow-card)]">
              {/* Lazy + <picture>: otherwise the home page's prefetch of /admissions/ made the
                  browser preload this 189 KB JPG while the home page was still loading. */}
              <Picture
                src="/images/campus/courtyard-activities.jpg"
                widths={[480, 960]}
                sizes="(min-width: 1024px) 50vw, 100vw"
                alt="Teachers and young children together in the gated courtyard of Kids Planet School, Dhalpur, Kullu"
                width={960}
                height={1280}
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] h-full w-full object-cover"
              />
            </div>
            <span aria-hidden className="absolute -right-3 -top-3 text-2xl text-gold">
              ✦
            </span>
          </FadeIn>
          <FadeIn delay={100}>
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary/8 text-primary">
              <ShieldCheck strokeWidth={1.75} size={22} />
            </span>
            <h2 className="mt-5 font-display text-3xl md:text-4xl">
              Safe hands, from the first day.
            </h2>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-ink-soft">
              Before anything else, a parent needs to trust where their child
              spends the day. Careful vans on the valley roads, a gated and
              watched campus, first aid and a call home the same day, and a
              child handed only to a named guardian, every single day. It is the quiet
              groundwork that lets a child simply get on with being a child.
            </p>
          </FadeIn>
        </div>
      </Section>

      {/* Practical details. Fees render as a table once FEES is filled in for the
          session; until then the card says how fees are shared. Ages and the
          walk-in policy come from 01-strategy/CLAIMS-SHEET.md. No dates until
          this cycle's are fixed (claims sheet). */}
      <Section tone="canvas">
        <div className="max-w-2xl">
          <Eyebrow>The practical details</Eyebrow>
          <h2 className="mt-4 font-display text-3xl md:text-4xl">
            Fees, ages, and how to join.
          </h2>
        </div>
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {/* min-w-0: let the fee table scroll inside its card instead of widening the page on phones. */}
          <FadeIn className="min-w-0">
            <Card className="h-full p-8">
              <div id="fees" className="scroll-mt-28" />
              <Eyebrow>Fees</Eyebrow>
              <h3 className="mt-3 font-display text-2xl md:text-3xl">
                Fees, session {FEES_SESSION}
              </h3>
              {FEES.length > 0 ? (
                <>
                  <p className="mt-4 text-sm leading-relaxed text-ink-soft"><PhoneText text={FEE_STATUS} /></p>
                  {/* The separate parts only, never a sum (Karan, 20 Dec 2026). */}
                  <ul className="mt-4 divide-y divide-line/70 border-y border-line/70 text-sm">
                    {FEES.map((f) => (
                      <li key={f.stage} className="py-2.5">
                        <span className="font-medium text-ink">{f.stage}</span>
                        <span className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-ink-soft">
                          <span>Registration <span className="tabular-nums text-ink">{inr(f.admission)}</span></span>
                          <span>Annual charge <span className="tabular-nums text-ink">{annualText(f.annual)}</span></span>
                          <span>Tuition <span className="tabular-nums text-ink">{inr(f.quarter)}</span> a quarter</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-xs leading-relaxed text-ink-soft">{FEE_NOTE} {SIBLING_NOTE}</p>
                  <Button href="/fees/" size="md" className="mt-5">
                    See the full fee structure
                  </Button>
                </>
              ) : (
                <p className="mt-4 leading-relaxed text-ink-soft">
                  Fees are set by stage, from Pre-Nursery to Class 8. Call or
                  visit and the office will walk you through the full breakdown
                  for your child&rsquo;s class.
                </p>
              )}
              <Button href={telHref} external variant="secondary" size="md" className="mt-3 sm:ml-3">
                Ask about fees
              </Button>
            </Card>
          </FadeIn>

          <FadeIn delay={100} className="min-w-0">
            <Card className="h-full p-8">
              <Eyebrow>Who can join</Eyebrow>
              <h3 className="mt-3 font-display text-2xl md:text-3xl">
                Ages and admission
              </h3>
              <table className="mt-5 w-full text-left text-sm">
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
              <ul className="mt-5 space-y-2 leading-relaxed text-ink-soft">
                <li>Admissions for {SCHOOL.admissionsYear} are open now, from Pre-Nursery to Class 8.</li>
                <li>{VISIT_LINE}</li>
                <li>{SESSION_START}</li>
                <li>English medium.</li>
                <li>
                  Still deciding?{" "}
                  <Link href="/parent/?new=1" className="font-semibold text-primary underline underline-offset-4">
                    Create a free parent profile
                  </Link>{" "}
                  and apply when you are ready.
                </li>
                <li>
                  No fee to apply.{" "}
                  <Link href="/admissions/apply/" className="font-semibold text-primary underline underline-offset-4">
                    Apply online
                  </Link>{" "}
                  or{" "}
                  <Link href="/admissions/status/" className="font-semibold text-primary underline underline-offset-4">
                    check an application
                  </Link>
                  .
                </li>
              </ul>
              <ul className="mt-5 space-y-1 text-sm text-ink">
                <li>Office hours (term time): {SCHOOL.timings.weekday}</li>
                <li>{SCHOOL.timings.saturday}</li>
              </ul>
            </Card>
          </FadeIn>
        </div>
      </Section>

      <Constellation shape="lean-left" className="bg-canvas pt-4" />

      {/* Book a visit / enquire. Every "Book a Visit" button on the site lands here,
          on the form, not on the steps above. #enquire stays for the header link. */}
      <Section tone="canvas" id="visit" className="pt-6 md:pt-8">
        <div id="enquire" aria-hidden />
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <FadeIn>
            <Eyebrow star>Book a visit or enquire</Eyebrow>
            <h2 className="mt-4 font-display text-3xl md:text-4xl">
              Tell us about your child, and when you would like to come.
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-ink-soft">
              Share a few details and a time that suits you, and the office
              will confirm your visit, usually within one working day.{" "}
              {VISIT_LINE} Prefer to talk?{" "}
              <PhoneText text={`Call ${SCHOOL.phoneDisplay} during office hours, or WhatsApp ${SCHOOL.whatsappDisplay} any time.`} />
            </p>
            <p className="mt-6 font-display text-xl italic text-primary">
              Come and see an ordinary morning here. It says more than we can.
            </p>
            <dl className="mt-8 space-y-3 text-sm text-ink">
              <div>
                <dt className="font-semibold text-ink">Where we are</dt>
                <dd className="text-ink-soft">
                  Gurubehar, Dhalpur, Kullu, Himachal Pradesh 175101
                </dd>
              </div>
            </dl>
          </FadeIn>
          <FadeIn delay={100}>
            <Card className="p-7 md:p-9">
              <InquiryForm />
            </Card>
          </FadeIn>
        </div>
      </Section>

      <Section tone="surface" id="questions">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <Eyebrow>Questions parents ask</Eyebrow>
            <h2 className="mt-4 font-display text-3xl md:text-4xl">
              Admissions, answered.
            </h2>
            <p className="mt-5 leading-relaxed text-ink-soft">
              Anything else?{" "}
              <PhoneText text={`Call ${SCHOOL.phoneDisplay} or WhatsApp ${SCHOOL.whatsappDisplay}, and the office will help.`} />
            </p>
            <Link
              href="/admissions/faq/"
              className="mt-5 inline-block font-semibold text-primary underline underline-offset-4"
            >
              All admissions questions, answered
            </Link>
          </div>
          <div className="divide-y divide-line border-y border-line">
            {FAQ.map((f) => (
              <details key={f.q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-semibold text-ink">
                  <span>{f.q}</span>
                  <span aria-hidden className="mt-0.5 text-gold transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 leading-relaxed text-ink-soft">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </Section>
    </>
  );
}
