import { CalendarDays, MessageCircle, Phone } from "lucide-react";
import { telHref, whatsappHref } from "@/lib/links";
import { WINTER_BREAK, WINTER_TITLE, WINTER_NOTICE_LINES, VISIT_LINE, PHONE_SHORT, WHATSAPP_SHORT } from "@/lib/admissionsFacts";

// The one admissions/holiday notice, used on home, /admissions/, /admissions/faq/, /preschool/,
// /contact/ and /admissions/apply/. Its wording comes from admissionsFacts.ts (WINTER_BREAK and
// friends), so switching the flag off updates every page at the next publish.
// Plain text and plain links, so it reads the same without JavaScript and to crawlers.
// Short on purpose (Karan, 20 Dec 2026: about 20 words), and each number appears ONCE, as a link.
export function AdmissionsNotice({
  tone = "light",
  className = "",
}: {
  tone?: "light" | "dark";
  className?: string;
}) {
  // Karan, 20 Dec 2026: "Remove the winter break notices from all screens." While WINTER_BREAK is on,
  // the notice box is not shown anywhere. When the flag is switched off (8 Feb 2027) the plain
  // "visiting the school" box returns.
  if (WINTER_BREAK) return null;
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
        {WINTER_BREAK ? (
          // Karan's exact wording (20 Dec 2026), nothing added: title, then one line per sentence.
          <span>
            <strong className="block font-semibold">{WINTER_TITLE}:</strong>
            {WINTER_NOTICE_LINES.map((line) => (
              <span key={line} className={`block ${soft}`}>{line}</span>
            ))}
          </span>
        ) : (
        <span>
          <span>{VISIT_LINE}</span>{" "}
          <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
            <a href={telHref} className={`inline-flex items-center gap-1 whitespace-nowrap ${link}`}>
              <Phone aria-hidden size={14} strokeWidth={2} /> Call {PHONE_SHORT}
            </a>
            <span aria-hidden className={soft}>·</span>
            <a
              href={whatsappHref("Hello, I have a question about admissions at Kids Planet.")}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1 whitespace-nowrap ${link}`}
            >
              <MessageCircle aria-hidden size={14} strokeWidth={2} /> WhatsApp {WHATSAPP_SHORT}
            </a>
          </span>
        </span>
        )}
      </p>
    </aside>
  );
}
