// Careers form client: one multipart POST to the kp-admissions Worker (/api/careers/apply).
// See admissions-online/worker/src/careers.mjs for the server side. Off (the page falls back to
// email and WhatsApp) unless NEXT_PUBLIC_ADMISSIONS_API is set at build time.

import { ADMISSIONS_API, ApiError } from "./admissions";

export { admissionsOnline as careersOnline } from "./admissions";

// Must match POSITIONS and EXPERIENCE in the Worker.
export const POSITIONS = [
  "Pre-primary teacher",
  "Primary teacher",
  "Middle-school subject teacher",
  "Support staff",
  "Other",
] as const;
export type Position = (typeof POSITIONS)[number];

export const EXPERIENCE = [
  "Less than 1 year",
  "1 to 2 years",
  "3 to 5 years",
  "6 to 10 years",
  "More than 10 years",
] as const;

/** The subject / role box, if this post has one: its label, hint, and whether it must be filled. */
export function subjectFor(position: string): { label: string; hint: string; required: boolean } | null {
  if (position === "Middle-school subject teacher")
    return { label: "Subject you teach", hint: "For example Science, Mathematics, English, Hindi or Social Science.", required: true };
  if (position === "Primary teacher")
    return { label: "Subjects you prefer (optional)", hint: "Leave empty if you teach all subjects.", required: false };
  if (position === "Support staff" || position === "Other")
    return { label: "Which work? (optional)", hint: "For example office, accounts, caretaker, driver or helper.", required: false };
  return null;
}

// The exact words the applicant agrees to. Stored with the application.
export const CAREERS_CONSENT_TEXT =
  "I agree to Kids Planet School keeping my application and CV for up to 12 months, to consider me for a post and to contact me about it.";

export const CV_MAX_BYTES = 5 * 1024 * 1024;
export const CV_ACCEPT =
  ".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp,application/pdf,application/msword," +
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/jpeg,image/png,image/webp";

/** '' when the file looks acceptable before sending; the server checks the contents again. */
export function cvProblem(file: File): string {
  const ext = (file.name.toLowerCase().match(/\.([a-z0-9]{1,5})$/) || [])[1] || "";
  const okExt = ["pdf", "doc", "docx", "jpg", "jpeg", "png", "webp"].includes(ext);
  const okType = /^(application\/pdf|application\/msword|application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document|image\/(jpeg|png|webp))$/.test(file.type);
  if (!okExt && !okType) return `${file.name} is not a PDF, Word document (DOC or DOCX) or photo (JPG or PNG).`;
  if (file.size === 0) return `${file.name} is empty.`;
  if (file.size > CV_MAX_BYTES && !file.type.startsWith("image/")) {
    return `${file.name} is ${(file.size / 1048576).toFixed(1)} MB. The limit is 5 MB: please save a smaller copy.`;
  }
  return "";
}

/** A random id for one filled-in form, so a retry of the same form is not saved twice. */
export function newClientId(): string {
  const b = crypto.getRandomValues(new Uint8Array(20));
  return Array.from(b, (x) => (x % 36).toString(36)).join("");
}

/**
 * Send the form and files in one request. XMLHttpRequest rather than fetch, for the upload
 * progress: a 5 MB CV over a hill-town connection takes a while.
 */
export function sendApplication(body: FormData, onProgress: (pct: number) => void): Promise<{ id: string; duplicate?: boolean }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${ADMISSIONS_API}/api/careers/apply`);
    xhr.timeout = 180_000;
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.min(99, Math.round((e.loaded / e.total) * 100)));
    };
    xhr.onload = () => {
      let data: { id?: string; duplicate?: boolean; error?: string } = {};
      try {
        data = JSON.parse(xhr.responseText || "{}");
      } catch {}
      if (xhr.status >= 200 && xhr.status < 300 && data.id) resolve({ id: data.id, duplicate: data.duplicate });
      else reject(new ApiError(data.error || "Something went wrong. Please try again.", xhr.status));
    };
    const offline = () =>
      reject(new ApiError("We could not reach the school's server. Check your connection and try again.", 0));
    xhr.onerror = offline;
    xhr.ontimeout = offline;
    xhr.send(body);
  });
}
