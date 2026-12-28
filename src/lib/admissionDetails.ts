// The rest of the printed admission form 2027-28 (Comms/forms/2027-28_new-admission-form), as short
// parts a parent can fill in any order, any time after sending the first page. Everything here is
// optional online. The server keeps the same list (admissions-online/worker/src/index.mjs,
// DETAIL_FIELDS and DETAIL_CHOICES): change both together. Never ask for Aadhaar here.

export type FieldKey =
  | "child_gender" | "blood_group" | "previous_school" | "previous_class" | "tc_status"
  | "father_name" | "father_phone" | "father_whatsapp" | "father_email" | "father_education" | "father_occupation"
  | "mother_name" | "mother_phone" | "mother_whatsapp" | "mother_email" | "mother_education" | "mother_occupation"
  | "sibling_at_school" | "address" | "landmark" | "post_office" | "pin_code"
  | "health_conditions" | "allergies" | "medicines" | "support_needs" | "medical_notes"
  | "travel_mode" | "van_point"
  | "pickup1_name" | "pickup1_relation" | "pickup1_phone" | "pickup2_name" | "pickup2_relation" | "pickup2_phone"
  | "social_category" | "religion" | "mother_tongue" | "heard_from";

export type Field = {
  key: FieldKey;
  label: string;
  type?: "text" | "tel" | "email" | "area" | "pick" | "ticks" | "select";
  /** [stored value, words shown] */
  options?: [string, string][];
  hint?: string;
  placeholder?: string;
  /** Shown only when another answer has this value. */
  when?: [FieldKey, string];
  /** Ticking this clears the others ("Nothing", "No"). */
  none?: string;
  half?: boolean;
};
export type Part = {
  id: string;
  title: string;
  about: string;
  groups: { heading?: string; fields: Field[] }[];
  /** The part counts as done when one answer from each list is there. */
  needs: FieldKey[][];
};

const same = (...v: string[]): [string, string][] => v.map((x) => [x, x]);

const parent = (p: "father" | "mother"): Field[] => [
  { key: `${p}_name`, label: "Full name" },
  { key: `${p}_phone`, label: "Mobile number", type: "tel", half: true },
  { key: `${p}_whatsapp`, label: "WhatsApp on this number?", type: "pick", options: same("Yes", "No"), half: true },
  { key: `${p}_email`, label: "Email", type: "email", placeholder: "Gmail, for the School Diary app" },
  { key: `${p}_education`, label: "Highest education", half: true },
  { key: `${p}_occupation`, label: "Occupation", half: true },
];

export const PARTS: Part[] = [
  {
    id: "child", title: "About your child", about: "Gender, blood group and last school",
    needs: [["child_gender"]],
    groups: [{ fields: [
      { key: "child_gender", label: "Gender", type: "pick", options: [["F", "Girl"], ["M", "Boy"], ["O", "Other"]] },
      { key: "blood_group", label: "Blood group", type: "select", options: [["A+", "A+"], ["A-", "A−"], ["B+", "B+"], ["B-", "B−"], ["AB+", "AB+"], ["AB-", "AB−"], ["O+", "O+"], ["O-", "O−"], ["Not known", "Not known"]] },
      { key: "previous_school", label: "Last school or play school", placeholder: "Name and place. Leave blank if this is the first school", half: true },
      { key: "previous_class", label: "Last class studied", half: true },
      { key: "tc_status", label: "Transfer certificate", type: "pick", options: [["First school", "First school, none"], ["Will upload", "I will add a photo here"], ["Will bring", "I will bring it"]] },
    ] }],
  },
  {
    id: "parents", title: "Parents", about: "Names, numbers, email and work",
    needs: [["father_name", "mother_name"]],
    groups: [
      { heading: "Father", fields: parent("father") },
      { heading: "Mother", fields: parent("mother") },
      { fields: [{ key: "sibling_at_school", label: "Brother or sister at Kids Planet now?", placeholder: "Name and class, if any" }] },
    ],
  },
  {
    id: "address", title: "Home address", about: "Where your child lives",
    needs: [["address"]],
    groups: [{ fields: [
      { key: "address", label: "House, street, village or ward", type: "area" },
      { key: "landmark", label: "Nearest landmark" },
      { key: "post_office", label: "Post office or tehsil", half: true },
      { key: "pin_code", label: "PIN code", type: "tel", half: true },
    ] }],
  },
  {
    id: "health", title: "Health and care", about: "So we can look after your child well",
    needs: [["health_conditions", "medical_notes"]],
    groups: [{ fields: [
      { key: "health_conditions", label: "Anything about your child's health we should know?", type: "ticks", none: "Nothing", options: same("Nothing", "Asthma", "Epilepsy / seizures", "Diabetes", "Heart condition", "Other"), hint: "Only the class teacher and the office see this." },
      { key: "allergies", label: "Any allergies?", placeholder: "Food, medicine, insects, dust" },
      { key: "medicines", label: "Any medicine taken regularly?", placeholder: "Name, and when" },
      { key: "support_needs", label: "Would your child benefit from any extra support?", type: "ticks", none: "No", options: same("No", "Seeing", "Hearing", "Speech", "Movement", "Learning", "Attention", "Other") },
      { key: "medical_notes", label: "Tell us more, if you would like to", type: "area" },
    ] }],
  },
  {
    id: "travel", title: "Getting to school and pick-up", about: "Van, and who may collect your child",
    needs: [["travel_mode"]],
    groups: [
      { fields: [
        { key: "travel_mode", label: "Will come to school by", type: "pick", options: same("School van", "Parents drop off", "Walks") },
        { key: "van_point", label: "Van pick-up and drop point", when: ["travel_mode", "School van"], hint: "The office will tell you whether a van covers your area." },
      ] },
      { heading: "Others who may collect your child or be called in an emergency", fields: [
        { key: "pickup1_name", label: "First person's name" },
        { key: "pickup1_relation", label: "Relation", half: true }, { key: "pickup1_phone", label: "Mobile number", type: "tel", half: true },
        { key: "pickup2_name", label: "Second person's name" },
        { key: "pickup2_relation", label: "Relation", half: true }, { key: "pickup2_phone", label: "Mobile number", type: "tel", half: true },
      ] },
    ],
  },
  {
    id: "records", title: "For Government records", about: "The school must report these on UDISE+",
    needs: [["social_category"], ["mother_tongue"]],
    groups: [{ fields: [
      { key: "social_category", label: "Social category", type: "pick", options: same("General", "SC", "ST", "OBC") },
      { key: "religion", label: "Religion", half: true },
      { key: "mother_tongue", label: "Mother tongue", half: true },
    ] }],
  },
];

export const HEARD_FROM = ["Friends or family", "Instagram or Facebook", "Google", "Website", "Banner or poster", "Live nearby", "Other"];

/** Word for word from the printed form 2027-28, sections 8 and 9. */
export const TERMS_VERSION = "2027-28";
export const PERMISSIONS = [
  "Photos and videos of school activities that include our child may be shared on the School Diary app, the class WhatsApp group, the school website and the school's social media.",
  "The school may use our child's Aadhaar details to create or link the child's APAAR ID, as the Government requires.",
];
export const DECLARATION = [
  "The details in this form are true. If any of them change, we will tell the school in writing.",
  "We will tell the school about any allergy, illness or medical condition our child has or develops.",
  "We accept the results declared by the school.",
  "We will pay the fees on time, quarterly or as they fall due. We understand that fees once paid are not refundable.",
  "We have read the school's rules, will follow them, and are responsible for our child's conduct.",
  "Our child will follow the school timings, routine and curriculum.",
  "The school or the Government may change the rules, fees or timings, and we will follow the changed rules.",
  "If fees are not paid when due, or in case of serious indiscipline, the Principal may remove our child's name from the school rolls.",
];

type Answers = Partial<Record<string, string>>;
export const partDone = (p: Part, d: Answers) => p.needs.every((any) => any.some((k) => !!d[k]?.trim()));

/** The first thing to fix in a part, or "" when it can be saved. Nothing is compulsory. */
export function partProblem(p: Part, d: Answers): string {
  for (const f of p.groups.flatMap((g) => g.fields)) {
    const v = (d[f.key] || "").trim();
    if (!v) continue;
    if (f.key === "pin_code" && !/^[1-9]\d{5}$/.test(v)) return "A PIN code has 6 digits.";
    if (f.key.endsWith("_phone") && !/^[6-9]\d{9}$/.test(v.replace(/\D/g, "").slice(-10))) return `Please check this mobile number: ${v}`;
    if (f.type === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) return `Please check this email: ${v}`;
  }
  return "";
}
