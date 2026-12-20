"use client";

import { useRef, useState } from "react";
import { MessageCircle, Phone } from "lucide-react";
import { telHref, whatsappHref } from "@/lib/links";
import { SCHOOL } from "@/lib/constants";
import { track } from "@/lib/track";
import Link from "next/link";
import { admissionsOnline, api, ApiError, CLASSES, visitSource } from "@/lib/admissions";
import { HumanCheck } from "@/components/admissions/HumanCheck";

// When a family would like to come. Kept to the office hours shown across the site.
const VISIT_TIMES = [
  "A weekday morning",
  "A weekday afternoon (before 3 PM)",
  "A Saturday, 9:30 AM to 1:30 PM",
  "Not sure yet, just enquiring",
] as const;

// Indian mobile: 10 digits, optionally written with +91, 91 or a leading 0.
function cleanPhone(raw: string): string | null {
  let d = raw.replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? d : null;
}

// Static-export friendly. On submit we (1) open WhatsApp with the message ready, synchronously in
// the click, so phone pop-up blockers allow it, and (2) when the admissions backend is on, save the
// enquiry for the office. The two are reported separately: "opened in WhatsApp" is not "saved by
// the school". Analytics: <kind>_attempt first, then <kind>_saved or <kind>_save_failed (status
// code only, never personal data). The legacy enquiry_submit / visit_request event still fires on
// each attempt so the kp-pulse dashboard keeps counting.
type SaveState = "idle" | "saving" | "saved" | "failed";
type Payload = { parent_name: string; phone: string; class_sought: string; message: string; source: string };

export function InquiryForm() {
  const [values, setValues] = useState({
    parent: "",
    phone: "",
    childClass: "",
    visit: "",
  });
  const [error, setError] = useState<string | null>(null);
  // The WhatsApp text that was opened, kept so the parent can reopen it if WhatsApp did not start.
  const [sent, setSent] = useState<string | null>(null);
  const [save, setSave] = useState<SaveState>("idle");
  const [human, setHuman] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  // What was last saved, and what is waiting for a retry. A re-send of the same details is not
  // saved twice; a retry sends exactly the payload that failed.
  const savedKey = useRef<string | null>(null);
  const pending = useRef<{ payload: Payload; kind: string } | null>(null);
  const busy = useRef(false);

  const set = (k: keyof typeof values) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (save === "failed") setSave("idle");
  };

  const saveEnquiry = async (payload: Payload, kind: string) => {
    if (busy.current) return;
    busy.current = true;
    pending.current = { payload, kind };
    setSave("saving");
    try {
      await api("POST", "/api/enquiry", { body: { ...payload, ts: human } });
      savedKey.current = JSON.stringify(payload);
      pending.current = null;
      setSave("saved");
      track(`${kind}_saved`, payload.class_sought || "class not given");
    } catch (err) {
      setSave("failed");
      track(`${kind}_save_failed`, err instanceof ApiError ? String(err.status) : "error");
    } finally {
      busy.current = false;
      setRound((n) => n + 1); // a human-check token works once
    }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (busy.current) return;
    if (!values.parent.trim() || !values.phone.trim()) {
      setError("Please add your name and a phone number so we can reach you.");
      return;
    }
    const phone = cleanPhone(values.phone);
    if (!phone) {
      setError("Please check the mobile number. It should have 10 digits, like 94180 23454.");
      return;
    }
    setError(null);
    const wantsVisit = values.visit !== "" && !values.visit.startsWith("Not sure");
    const kind = wantsVisit ? "visit_request" : "enquiry";
    const visitLine = wantsVisit ? `Preferred visit time: ${values.visit}` : "";
    const lines = [
      wantsVisit
        ? "Hello Kids Planet, I would like to book a visit to the school."
        : "Hello Kids Planet, I would like to enquire about admissions.",
      `Parent: ${values.parent.trim()}`,
      `Phone: ${phone}`,
      values.childClass ? `Class of interest: ${values.childClass}` : "",
      visitLine,
    ].filter(Boolean);
    const classLabel = values.childClass || "class not given";
    track(`${kind}_attempt`, classLabel);
    track(wantsVisit ? "visit_request" : "enquiry_submit", classLabel);

    // WhatsApp first, synchronously inside the click: after an await a phone blocks the pop-up.
    const text = lines.join("\n");
    setSent(text);
    window.open(whatsappHref(text), "_blank", "noopener,noreferrer");

    if (admissionsOnline) {
      const payload: Payload = {
        parent_name: values.parent.trim(),
        phone,
        class_sought: values.childClass,
        // The visit time rides in the message so the office sees it without a server change.
        message: visitLine,
        source: visitSource(),
      };
      if (savedKey.current === JSON.stringify(payload)) return; // already saved, do not save twice
      void saveEnquiry(payload, kind);
    }
  };

  const retry = () => {
    if (pending.current) void saveEnquiry(pending.current.payload, pending.current.kind);
  };

  const field =
    "w-full rounded-xl border border-line bg-canvas px-4 py-3 text-ink " +
    "placeholder:text-ink-soft/60 focus:border-primary focus-visible:outline-2 " +
    "focus-visible:outline-primary-deep focus-visible:outline-offset-2";
  const labelCls = "block text-sm font-semibold text-ink";

  const classes = CLASSES;

  return (
    <form data-form="enquiry" onSubmit={onSubmit} className="space-y-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="parent" className={labelCls}>
            Parent or guardian name
          </label>
          <input
            id="parent"
            name="parent"
            type="text"
            autoComplete="name"
            value={values.parent}
            onChange={set("parent")}
            className={`mt-2 ${field}`}
            placeholder="Your full name"
          />
        </div>
        <div>
          <label htmlFor="phone" className={labelCls}>
            Phone number
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            value={values.phone}
            onChange={set("phone")}
            className={`mt-2 ${field}`}
            placeholder="10 digit mobile number"
          />
        </div>
      </div>

      <div>
        <label htmlFor="childClass" className={labelCls}>
          Class of interest
        </label>
        <select
          id="childClass"
          name="childClass"
          value={values.childClass}
          onChange={set("childClass")}
          className={`mt-2 ${field}`}
        >
          <option value="">Not sure yet</option>
          {classes.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="visitTime" className={labelCls}>
          When would you like to visit?
        </label>
        <select
          id="visitTime"
          name="visitTime"
          value={values.visit}
          onChange={set("visit")}
          className={`mt-2 ${field}`}
        >
          <option value="">Choose a time (optional)</option>
          {VISIT_TIMES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      {admissionsOnline && <HumanCheck onToken={setHuman} resetKey={round} />}

      {error && (
        <p role="alert" className="text-sm font-medium text-primary">
          {error}
        </p>
      )}

      {save === "failed" && (
        <div role="alert" className="rounded-xl border border-gold bg-gold/10 p-4 text-sm leading-relaxed text-ink">
          <p className="font-semibold">Your details did not reach the school office.</p>
          <p className="mt-1">
            {sent ? "WhatsApp may still have opened with your message: if you pressed Send there, the office has it. " : ""}
            Please try again, or call or WhatsApp the office directly.
          </p>
          <div className="mt-3 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={retry}
              className="inline-flex items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-canvas hover:bg-primary-deep"
            >
              Try again
            </button>
            <a href={telHref} className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 px-5 py-2.5 text-sm font-semibold text-primary">
              <Phone size={15} strokeWidth={1.75} /> Call {SCHOOL.phoneDisplay}
            </a>
            <a
              href={whatsappHref(sent ?? undefined)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 px-5 py-2.5 text-sm font-semibold text-primary"
            >
              <MessageCircle size={15} strokeWidth={1.75} /> WhatsApp {SCHOOL.whatsappDisplay}
            </a>
          </div>
        </div>
      )}

      {sent && !error && save !== "failed" && (
        <div role="status" className="rounded-xl border border-primary/30 bg-primary/5 p-4 text-sm leading-relaxed text-ink">
          <p>
            <strong className="font-semibold">Your message is ready in WhatsApp.</strong> Please press Send there.
            If WhatsApp did not open,{" "}
            <a
              href={whatsappHref(sent)}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary underline underline-offset-4"
            >
              open WhatsApp again
            </a>{" "}
            or call{" "}
            <a href={telHref} className="font-semibold text-primary underline underline-offset-4">
              {SCHOOL.phoneDisplay}
            </a>
            .
          </p>
          {save === "saving" && <p className="mt-2 text-ink-soft">Saving your details for the school office…</p>}
          {save === "saved" && (
            <p className="mt-2">
              <strong className="font-semibold">Saved by the school.</strong> The office has your details and will
              call you back, even if the WhatsApp message is not sent.
            </p>
          )}
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="submit"
          disabled={save === "saving"}
          className="inline-flex disabled:cursor-wait disabled:opacity-70 items-center justify-center gap-2 rounded-full bg-primary px-7 py-3.5 text-base font-semibold text-canvas transition-colors hover:bg-primary-deep active:scale-[0.98]"
        >
          <MessageCircle size={18} strokeWidth={1.75} />
          Send on WhatsApp
        </button>
        <a
          href={telHref}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-primary/40 px-7 py-3.5 text-base font-semibold text-primary transition-colors hover:bg-primary hover:text-canvas active:scale-[0.98]"
        >
          <Phone size={18} strokeWidth={1.75} />
          Call {SCHOOL.phoneDisplay}
        </a>
      </div>
      <p className="text-xs text-ink-soft">
        A few details, then WhatsApp opens with your message ready to send to the
        school office. Ask anything there. We usually reply within one working day.
        {admissionsOnline && " We also keep a note of it so the office can call you back."}{" "}
        <Link href="/privacy/" className="font-semibold text-primary underline underline-offset-4">
          How we look after your details
        </Link>
      </p>
    </form>
  );
}
