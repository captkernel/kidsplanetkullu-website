import { CalendarDays, MessageCircle, Phone } from "lucide-react";
import { SCHOOL } from "@/lib/constants";
import { telHref, whatsappHref } from "@/lib/links";
import { WINTER_BREAK, WINTER_TITLE, WINTER_DATES, WINTER_CONTACT, VISIT_LINE } from "@/lib/admissionsFacts";

// The one admissions/holiday notice, used on home, /admissions/, /admissions/faq/, /preschool/,
// /contact/ and /admissions/apply/. Its wording comes from admissionsFacts.ts (WINTER_BREAK and
// friends), so switching the flag off updates every page at the next publish.
// Plain text and plain links, so it reads the same without JavaScript and to crawlers.
export function AdmissionsNotice({
  tone = "light",
  className = "",
}: {
  tone?: "light" | "dark";
  className?: string;
}) {
  const dark = tone === "dark";
  const box = dark
    ? "border-canvas/25 bg-black/25 text-canvas"
    : "border-gold/50 bg-gold/10 text-ink";
  const soft = dark ? "text-canvas/85" : "text-ink-soft";
  const link = dark
    ? "font-semibold text-gold-soft underline underline-offset-4 hover:text-gold"
    : "font-semibold text-primary underline underline-offset-4 hover:text-primary-deep";

  return (
    <aside
      aria-label={WINTER_BREAK ? WINTER_TITLE : "Visiting the school"}
      className={`rounded-2xl border px-4 py-3.5 text-sm leading-relaxed sm:px-5 ${box} ${className}`}
    >
      <p className="flex items-start gap-2.5">
        <CalendarDays aria-hidden size={17} strokeWidth={1.75} className={`mt-0.5 shrink-0 ${dark ? "text-gold-soft" : "text-primary"}`} />
        <span>
          {WINTER_BREAK ? (
            <>
              <strong className="font-semibold">{WINTER_TITLE}.</strong>{" "}
              <span className={soft}>{WINTER_DATES}</span>{" "}
              <span>{WINTER_CONTACT}</span>
            </>
          ) : (
            <span>{VISIT_LINE}</span>
          )}
          <span className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1">
            <a href={telHref} className={`inline-flex items-center gap-1 ${link}`}>
              <Phone aria-hidden size={14} strokeWidth={2} /> Call {SCHOOL.phoneDisplay}
            </a>
            <a
              href={whatsappHref("Hello, I have a question about admissions at Kids Planet.")}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1 ${link}`}
            >
              <MessageCircle aria-hidden size={14} strokeWidth={2} /> WhatsApp {SCHOOL.whatsappDisplay}
            </a>
          </span>
        </span>
      </p>
    </aside>
  );
}
