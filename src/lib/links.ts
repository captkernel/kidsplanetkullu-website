import { SCHOOL } from "./constants";

// Prospective-parent journey. Kept lean for a one-line nav <= 80px tall.
export const PRIMARY_NAV = [
  { href: "/about", label: "About" },
  { href: "/programs", label: "Programs" },
  { href: "/admissions", label: "Admissions" },
  // Desktop header shows Fees from 1280px only (it pushed "Book a Visit" off a 1024px screen);
  // the phone menu always shows it.
  { href: "/fees/", label: "Fees", wideOnly: true },
  { href: "/faculty", label: "Faculty" },
  { href: "/contact", label: "Contact" },
] as const;

export const whatsappHref = (message?: string) =>
  `https://wa.me/${SCHOOL.whatsapp}${
    message ? `?text=${encodeURIComponent(message)}` : ""
  }`;

export const telHref = `tel:${SCHOOL.phone}`;
export const mailHref = `mailto:${SCHOOL.email}`;
