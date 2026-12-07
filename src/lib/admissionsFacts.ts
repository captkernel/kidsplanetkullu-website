// Admissions facts shared by /admissions/ and /admissions/faq/, so the two pages can never
// disagree. Change a fact here, once.

// Amounts in rupees, from the school's fee sheet for 2026-27 (K:\2026-27\04 Finance\Fee Structure),
// confirmed by the Vice Principal on 23 Nov 2026. Tuition is billed per QUARTER, four times a year.
// Leave FEES empty to show the "ask the office" text instead. Update here when 2027-28 is fixed
// (and change FEES_SESSION).
export const FEES: { stage: string; admission: number; annual: number; quarter: number }[] = [
  { stage: "Pre-Nursery to UKG", admission: 12000, annual: 14000, quarter: 6600 },
  { stage: "Class 1 to 5", admission: 10000, annual: 14000, quarter: 7000 },
  { stage: "Class 6 to 8", admission: 10000, annual: 14000, quarter: 8500 },
];
export const FEES_SESSION = "2026-27";
export const FEE_NOTE =
  "These are the fees for the current session. Registration is paid once, by new admissions only. Annual charges are paid in two halves and tuition in four instalments through the year. Any change for 2027-28 will be shown here.";
export const yearTotal = (f: { annual: number; quarter: number }) => f.annual + f.quarter * 4;
export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");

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
  "The new session begins in February for Classes 1 to 8, and in March for the kindergarten classes, Pre-Nursery to UKG.";

export const DOCUMENTS =
  "Your child's birth certificate and a recent photo, and the last report card or transfer certificate if your child has been to school before.";

export const TRANSPORT =
  "School vans run known, supervised routes across the Kullu town area. Ask the office whether a van covers your area.";
