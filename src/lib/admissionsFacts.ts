// Admissions facts shared by /admissions/ and /admissions/faq/, so the two pages can never
// disagree. Change a fact here, once.

// ---- Fees: ONE fee state drives every fee message on the site (/fees/, /admissions/#fees, the
// FAQ, /preschool/, llms.txt by hand). Amounts in rupees, from the school's fee sheet for 2026-27
// (K:\2026-27\04 Finance\Fee Structure), confirmed by the Vice Principal on 23 Nov 2026.
// Tuition is billed per QUARTER, four times a year. The 2027-28 fees are the SAME as 2026-27 (Karan, 28 Dec 2026).
// When a later session is fixed: change the amounts, FEES_SESSION, NEXT_FEES_SESSION and NEXT_FEES_ANNOUNCED.
// Sibling concession (50% of tuition, younger child): approved for publication by Karan, 28 Dec 2026.
// Phone numbers as written in running text. A notice, banner or paragraph shows each number ONCE,
// as a link (calls tel:+919418023454, WhatsApp wa.me/918091692099): render strings that contain
// them through <PhoneText>, which links them, and do not add a second "Call ..." link beside them.
export const PHONE_SHORT = "94180 23454";
export const WHATSAPP_SHORT = "80916 92099";

export const FEES: { stage: string; admission: number; annual: number; quarter: number }[] = [
  { stage: "Pre-Nursery to UKG", admission: 12000, annual: 14000, quarter: 6600 },
  { stage: "Class 1 to 5", admission: 10000, annual: 14000, quarter: 7000 },
  { stage: "Class 6 to 8", admission: 10000, annual: 14000, quarter: 8500 },
];
export const FEES_SESSION = "2027-28";
export const NEXT_FEES_SESSION = "2028-29";
export const NEXT_FEES_ANNOUNCED: boolean = true;
export const TUITION_DUE = ["10 March", "10 June", "10 September", "10 November"];
export const FEES_PDF = "/fees/kids-planet-fees-2027-28.pdf";
export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");
/** Annual charge is always shown as its two halves, e.g. "₹7,000 × 2" (Karan, 20 Dec 2026), never as one sum. */
export const annualText = (annual: number) => `${inr(annual / 2)} × 2`;
// NEVER show a sum of the fees (no yearly or first-year total) anywhere: only the separate parts,
// registration, annual charge and tuition per quarter (Karan, 20 Dec 2026). check-seo.mjs fails the
// build on "Yearly total", "First year", "total for the year" or any of the old computed totals.
/** The one line every page uses to say which year's fees these are. */
export const FEE_STATUS_LEAD = `These are the ${FEES_SESSION} fees.`;
export const FEE_STATUS_NEXT = NEXT_FEES_ANNOUNCED
  ? ""
  : `Fees for ${NEXT_FEES_SESSION} will be announced here; call ${PHONE_SHORT} to ask.`;
export const FEE_STATUS = `${FEE_STATUS_LEAD}${FEE_STATUS_NEXT ? " " + FEE_STATUS_NEXT : ""}`;
/** Shorter form for tables and FAQ answers. */
export const FEE_STATUS_SHORT = NEXT_FEES_ANNOUNCED
  ? `Fees shown are for ${FEES_SESSION}.`
  : `Fees for ${NEXT_FEES_SESSION} are not announced yet; these are the ${FEES_SESSION} fees.`;
/** The sibling concession, said the same way everywhere. */
export const SIBLING_NOTE = "When a brother or sister studies at Kids Planet, the younger child gets 50% off tuition.";
/** The fees in words, part by part, for FAQ answers and JSON-LD. Never a sum. */
const byStage = (pick: (f: (typeof FEES)[number]) => number) => {
  const v = FEES.map(pick);
  return v.every((x) => x === v[0])
    ? `${inr(v[0])} for every stage`
    : FEES.map((f) => `${inr(pick(f))} for ${f.stage}`).join(", ");
};
export const FEE_PARTS_TEXT =
  `Tuition per quarter is ${byStage((f) => f.quarter)}, paid four times a year (due ${TUITION_DUE.join(", ")}). ` +
  `The annual charge is ${inr(FEES[0].annual / 2)} × 2 (paid in two halves) for every stage. ` +
  `New admissions also pay a one-time registration of ${byStage((f) => f.admission)}. ${SIBLING_NOTE}`;
export const FEE_NOTE =
  "Registration is paid once, by new admissions only. The annual charge is paid in two halves. Tuition is paid every quarter, four times a year.";

// ---- Board. Owner decision (Karan, 20 Dec 2026): Kids Planet follows the HPBOSE syllabus for
// Classes 1 to 8. Say exactly that. Do NOT say the school is affiliated to or recognised by any
// board: the recognition renewal status is unconfirmed. Pre-school (Pre-Nursery to UKG) is
// play-based; claim no board for it.
export const BOARD_LINE = "Kids Planet follows the HPBOSE syllabus for Classes 1 to 8.";
export const BOARD_EXPANDED = "HPBOSE is the Himachal Pradesh Board of School Education.";
export const BOARD_SHORT = "Follows the HPBOSE syllabus for Classes 1 to 8";
export const PRESCHOOL_APPROACH = "Pre-Nursery to UKG is play-based.";

// ---- Winter break. A static export cannot change itself on a date, so this is a flag.
// Switch WINTER_BREAK off on 8 Feb 2027 (Classes 1-8 return) / adjust on 8 Mar (Pre-Nursery to UKG
// return). Owner decision (Karan, 20 Dec 2026): the numbers do NOT change in winter. Calls: 94180 23454;
// WhatsApp: 80916 92099 (its own number since 20 Dec 2026).
export const WINTER_BREAK: boolean = true;
export const WINTER_TITLE = "Winter break";
/** The notice (AdmissionsNotice), word for word as Karan wrote it on 20 Dec 2026. One line each,
 * nothing added: no phone numbers inside the winter notice ("just this"). */
export const WINTER_NOTICE_LINES = [
  "Classes 1 to 8 are on winter break from Sunday 27 December 2026 and return on Monday 8 February 2027.",
  "Pre-Nursery to UKG return on Monday 8 March 2027.",
  "Visitors are welcome from Sunday 10 January 2027.",
];
export const WINTER_NOTICE = WINTER_NOTICE_LINES.join(" ");
/** The full dates, for the FAQ and llms.txt (same wording as the notice). */
export const WINTER_DATES = WINTER_NOTICE_LINES.slice(0, 2).join(" ");

/** How to visit, said once for the whole site. Follows the winter flag. Carries NO phone number:
 * every place that shows it already links the numbers once beside it. */
export const VISIT_LINE = WINTER_BREAK
  ? "Visitors are welcome from Sunday 10 January 2027. The school office is closed till 8 January; you can call or WhatsApp us any time."
  : "Walk in on any working day. No appointment needed.";
/** Very short form for "at a glance" tables (the Phone and WhatsApp rows carry the numbers). */
export const VISIT_SHORT = WINTER_BREAK
  ? "Visitors are welcome from Sunday 10 January 2027 (office closed till 8 January)"
  : "Any working day, no appointment";

// From 01-strategy/CLAIMS-SHEET.md (school policy).
export const AGES: [string, string][] = [
  ["Pre-Nursery", "2 years and above (reopens with the 2027-28 session)"],
  ["Nursery", "3 years completed"],
  ["LKG", "4 years completed"],
  ["UKG", "5 years completed"],
  ["Class 1", "6 years completed"],
];
// Himachal Education Department letters of 24-12-2025, 12-03-2026 and 08-10-2026: the age for
// Nursery to Class 1 is counted on 30 September of the admission year, in every school.
export const AGE_NOTE =
  "For Nursery to Class 1, the age is counted on 30 September 2027, as the Himachal Education Department requires. A child may join from the first day of the session if the birthday falls by then.";

export const SESSION_START =
  "The 2027-28 session begins on Monday 8 February 2027 for Classes 1 to 8, and on Monday 8 March 2027 for Pre-Nursery to UKG.";

export const DOCUMENTS =
  "Your child's birth certificate and a recent photo, and the last report card or transfer certificate if your child has been to school before.";

/** One school from 2 to about 14, said the same way on home, /preschool/, /programs/, the FAQ
 * and llms.txt (by hand). AI assistants did not pick this up from the class lists alone. */
export const ONE_SCHOOL_LINE =
  "Children can join at 2 in Pre-Nursery and stay right through Class 8, to about 14: one school, one family of teachers, and no change of school after UKG.";

export const TRANSPORT =
  "School vans run known, supervised routes across the Kullu town area. Ask the office whether a van covers your area.";
