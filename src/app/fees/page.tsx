import type { Metadata } from "next";
import Link from "next/link";
import { FileDown, Info } from "lucide-react";

import { pageMetadata, webPageJsonLd } from "@/lib/metadata";
import { PageHero } from "@/components/PageHero";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { PrintButton } from "@/components/PrintButton";
import { Section } from "@/components/ui/Section";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { SCHOOL } from "@/lib/constants";
import { telHref } from "@/lib/links";
import { PhoneText } from "@/components/PhoneText";
import {
  FEES,
  FEES_SESSION,
  FEE_STATUS_LEAD,
  FEE_STATUS_NEXT,
  FEE_NOTE,
  SIBLING_NOTE,
  FEES_PDF,
  TUITION_DUE,
  inr,
  annualText,
} from "@/lib/admissionsFacts";

// Every figure and every fee sentence comes from admissionsFacts.ts (the one fee state).
// Sibling concession: approved for publication by Karan, 28 Dec 2026 (SIBLING_NOTE).
// No sum of the fees anywhere, only the separate parts (Karan, 20 Dec 2026).
const PATH = "/fees/";
const TITLE = "Fee Structure";
const DESCRIPTION = `Kids Planet School, Kullu fees for ${FEES_SESSION}: registration, annual charge and quarterly tuition for Pre-Nursery to UKG, Class 1 to 5 and Class 6 to 8.`;

export const metadata: Metadata = pageMetadata({ path: PATH, title: TITLE, description: DESCRIPTION });

export default function FeesPage() {
  return (
    <>
      <JsonLd data={webPageJsonLd({ path: PATH, name: `${TITLE} | Kids Planet School, Kullu`, description: DESCRIPTION })} />
      {/* Letterhead for the printed / PDF copy only. */}
      <div className="print-only print-flex hidden items-center gap-3 px-5 pt-2">
        <picture>
          <source type="image/webp" srcSet="/kp-crest-176.webp" />
          <img src="/kp-crest-176.png" alt="" width={44} height={48} className="h-12 w-auto" />
        </picture>
        <div>
          <p className="font-display text-xl font-semibold text-ink">Kids Planet School</p>
          <p className="text-xs text-ink-soft">Gurubehar, Dhalpur, Kullu, Himachal Pradesh 175101 · {SCHOOL.motto}</p>
        </div>
      </div>
      <PageHero
        eyebrow={`Fees, session ${FEES_SESSION}`}
        title="Kids Planet School fees"
        intro={`The ${FEES_SESSION} fees at Kids Planet, by stage. Registration is paid once, the annual charge in two halves, and tuition every quarter.`}
      />
      <Breadcrumbs trail={[{ name: "Fees", path: PATH }]} />

      <Section tone="canvas" className="!py-10 md:!py-14">
        <div className="mx-auto max-w-4xl">
          <p
            role="note"
            className="flex items-start gap-3 rounded-2xl border border-gold/50 bg-gold/10 px-4 py-3.5 text-base leading-relaxed text-ink sm:px-5"
          >
            <Info aria-hidden size={19} strokeWidth={1.75} className="mt-1 shrink-0 text-primary" />
            <span>
              <strong className="font-semibold">{FEE_STATUS_LEAD}</strong> <PhoneText text={FEE_STATUS_NEXT} />
            </span>
          </p>

          <div className="no-print mt-6 flex flex-wrap gap-3">
            <PrintButton />
            <a
              href={FEES_PDF}
              download
              className="inline-flex items-center justify-center gap-2 rounded-full border border-primary/40 px-5 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-canvas"
            >
              <FileDown aria-hidden size={16} strokeWidth={1.75} />
              Download the PDF
            </a>
          </div>

          <div className="fees-grid mt-8 grid gap-6 md:grid-cols-3 md:gap-5">
            {FEES.map((f) => (
              <Card key={f.stage} className="fee-card min-w-0 p-5 sm:p-6">
                <h2 className="font-display text-2xl">{f.stage}</h2>
                <table className="mt-4 w-full text-left text-sm">
                  <caption className="sr-only">
                    Fees for {f.stage}, session {FEES_SESSION}
                  </caption>
                  <tbody>
                    <tr className="border-b border-line/70">
                      <th scope="row" className="py-2.5 pr-3 align-top font-medium text-ink">
                        Registration
                        <span className="block text-xs font-normal text-ink-soft">One time, new admissions only</span>
                      </th>
                      <td className="py-2.5 text-right align-top tabular-nums text-ink">{inr(f.admission)}</td>
                    </tr>
                    <tr className="border-b border-line/70">
                      <th scope="row" className="py-2.5 pr-3 align-top font-medium text-ink">
                        Annual charge
                        <span className="block text-xs font-normal text-ink-soft">
                          Paid in two halves
                        </span>
                      </th>
                      <td className="py-2.5 text-right align-top tabular-nums whitespace-nowrap text-ink">{annualText(f.annual)}</td>
                    </tr>
                    <tr>
                      <th scope="row" className="py-2.5 pr-3 align-top font-medium text-ink">
                        Tuition per quarter
                        <span className="block text-xs font-normal text-ink-soft">
                          Four times a year, due {TUITION_DUE.join(", ")}
                        </span>
                      </th>
                      <td className="py-2.5 text-right align-top tabular-nums text-ink">{inr(f.quarter)}</td>
                    </tr>
                  </tbody>
                </table>
              </Card>
            ))}
          </div>

          <div className="mt-8 space-y-3 text-base leading-relaxed text-ink-soft">
            <p>{FEE_NOTE}</p>
            <p className="font-semibold text-ink">{SIBLING_NOTE}</p>
            <p>There is no fee to apply. The registration is paid only when your child joins.</p>
            <p className="print-only hidden">
              Kids Planet School, Gurubehar, Dhalpur, Kullu, Himachal Pradesh 175101. Call {SCHOOL.phoneDisplay}.
              WhatsApp {SCHOOL.whatsappDisplay}. kidsplanetkullu.com/fees/
            </p>
          </div>

          <div className="no-print mt-10 flex flex-wrap gap-3">
            <Button href="/admissions/apply/" size="md">
              Apply online
            </Button>
            <Button href={telHref} external variant="secondary" size="md">
              Ask about fees: {SCHOOL.phoneDisplay}
            </Button>
          </div>
          <p className="no-print mt-6 text-sm text-ink-soft">
            Ages, documents and how to join are on the{" "}
            <Link href="/admissions/" className="font-semibold text-primary underline underline-offset-4">
              admissions page
            </Link>
            .
          </p>
        </div>
      </Section>
    </>
  );
}
