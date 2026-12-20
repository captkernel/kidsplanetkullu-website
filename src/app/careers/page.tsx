import type { Metadata } from "next";
import { Mail, MessageCircle } from "lucide-react";

import { pageMetadata, webPageJsonLd } from "@/lib/metadata";
import { PageHero } from "@/components/PageHero";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { Section } from "@/components/ui/Section";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Card } from "@/components/ui/Card";
import { SCHOOL } from "@/lib/constants";
import { mailHref, whatsappHref } from "@/lib/links";
import { careersOnline } from "@/lib/careers";
import { CareersForm } from "@/components/careers/CareersForm";
import { CareersGate } from "@/components/careers/CareersGate";

// Evergreen careers page. No vacancies are listed and there is NO JobPosting markup, because no
// real opening is confirmed. TODO: add real openings + JobPosting JSON-LD when Karan confirms a vacancy.
// The application form (20 Dec 2026) posts to the kp-admissions Worker (/api/careers/apply); the office
// reads applications in the portal under Careers -> Job Applications. Without the backend configured at
// build time, or until the Worker's /health reports features.careers (CareersGate), the form is left out
// and the email / WhatsApp card below is the way to apply.
const PATH = "/careers/";
const TITLE = "Teacher Jobs & Careers";
const DESCRIPTION =
  "Teach at Kids Planet School, Dhalpur, Kullu: an English-medium school for Pre-Nursery to Class 8, since 2010. Apply online with your CV, or send it by email or WhatsApp.";

const LOOK_FOR = [
  "You speak and teach in clear English.",
  "You are patient with children, and firm when it matters.",
  "You prepare your lessons and check children's work.",
  "You keep parents informed, politely and on time.",
  "You work well with other teachers and the office.",
  "A teaching qualification (such as B.Ed. or D.El.Ed.) helps. Tell us what you have.",
];

export const metadata: Metadata = pageMetadata({ path: PATH, title: TITLE, description: DESCRIPTION });

export default function CareersPage() {
  return (
    <>
      <JsonLd data={webPageJsonLd({ path: PATH, name: `${TITLE} | Kids Planet School, Kullu`, description: DESCRIPTION })} />
      <PageHero
        eyebrow="Careers"
        title="Work at Kids Planet"
        intro="We are always glad to hear from good teachers in the Kullu valley."
      />
      <Breadcrumbs trail={[{ name: "Careers", path: PATH }]} />

      <Section tone="canvas" className="!py-12 md:!py-16">
        <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <Eyebrow>Who we are</Eyebrow>
            <h2 className="mt-3 font-display text-3xl">An English-medium school in Dhalpur, Kullu.</h2>
            <div className="mt-4 space-y-3 text-lg leading-relaxed text-ink-soft">
              <p>
                Kids Planet School teaches children from Pre-Nursery to Class 8 at Gurubehar, Dhalpur, Kullu.
                It was founded in {SCHOOL.founded} by {SCHOOL.founder}.
              </p>
              <p>
                We have 184 children and 14 teachers, about 13 children to every teacher across the school.
                Every child belongs to one of four houses.
              </p>
            </div>

            <div className="mt-10">
              <Eyebrow>What we look for in a teacher</Eyebrow>
            </div>
            <ul className="mt-4 space-y-2.5 text-lg leading-relaxed text-ink-soft">
              {LOOK_FOR.map((t) => (
                <li key={t} className="flex gap-2.5">
                  <span aria-hidden className="text-gold">✦</span>
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <Card className="h-fit p-7 md:p-8">
            <Eyebrow>How to apply</Eyebrow>
            <h2 className="mt-3 font-display text-2xl">Send a CV and a short note.</h2>
            {careersOnline && (
              <CareersGate>
                <p className="mt-3 leading-relaxed text-ink-soft">
                  <a href="#apply" className="font-semibold text-primary underline underline-offset-4">Apply online below</a>,
                  or send it by email or WhatsApp.
                </p>
              </CareersGate>
            )}
            <p className="mt-3 leading-relaxed text-ink-soft">
              Tell us which classes or subjects you would like to teach, and where you have taught before.
            </p>
            <ul className="mt-5 space-y-3">
              <li>
                <a href={mailHref} className="inline-flex items-center gap-2 font-semibold text-primary underline underline-offset-4">
                  <Mail aria-hidden size={17} strokeWidth={1.75} /> {SCHOOL.email}
                </a>
              </li>
              <li>
                <a
                  href={whatsappHref("Hello, I would like to apply to teach at Kids Planet. I am sending my CV.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-semibold text-primary underline underline-offset-4"
                >
                  <MessageCircle aria-hidden size={17} strokeWidth={1.75} /> WhatsApp {SCHOOL.whatsappDisplay}
                </a>
              </li>
            </ul>
            <p className="mt-5 text-sm leading-relaxed text-ink-soft">
              We keep applications on file and contact you when a post opens.
            </p>
          </Card>
        </div>
      </Section>

      {careersOnline && (
        <CareersGate>
        <Section tone="surface" className="!py-12 md:!py-16">
          <div id="apply" className="mx-auto max-w-3xl scroll-mt-28">
            <Eyebrow>Apply online</Eyebrow>
            <h2 className="mt-3 font-display text-3xl">Your application, straight to the school office.</h2>
            <p className="mt-4 rounded-xl border border-line bg-canvas px-4 py-3 leading-relaxed text-ink">
              No specific openings right now; we keep applications on file for the next session.
            </p>
            <div className="mt-8">
              <CareersForm />
            </div>
          </div>
        </Section>
        </CareersGate>
      )}
    </>
  );
}
