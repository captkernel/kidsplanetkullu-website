import { Fragment, type ReactNode } from "react";
import { telHref, whatsappHref } from "@/lib/links";

// Renders a plain fact string with the school's two numbers turned into links: the call number
// (94180 23454, with or without +91) to tel:+919418023454, the WhatsApp number (80916 92099) to
// wa.me/918091692099. The same string can then go into JSON-LD as plain text and onto the page
// as tappable links, so a notice or paragraph never needs a second "Call ..." link beside it.
const NUMBER = /(\+91[\s ]?)?(94180[\s ]?23454|80916[\s ]?92099)/g;

export function PhoneText({ text, linkClassName = "font-semibold text-primary underline underline-offset-4" }: { text: string; linkClassName?: string }) {
  const parts: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(NUMBER)) {
    const i = m.index ?? 0;
    if (i > last) parts.push(text.slice(last, i));
    const wa = m[2].startsWith("80916");
    parts.push(
      <a
        key={i}
        href={wa ? whatsappHref() : telHref}
        className={`whitespace-nowrap ${linkClassName}`}
        {...(wa ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {m[0]}
      </a>
    );
    last = i + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <Fragment>{parts}</Fragment>;
}
