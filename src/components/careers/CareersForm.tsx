"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Check, FileUp, Loader2, MessageCircle, Phone, Send, X } from "lucide-react";

import { SCHOOL } from "@/lib/constants";
import { telHref, whatsappHref } from "@/lib/links";
import { track } from "@/lib/track";
import { ApiError, shrinkImage, visitSource } from "@/lib/admissions";
import {
  CAREERS_CONSENT_TEXT, CV_ACCEPT, CV_MAX_BYTES, cvProblem, EXPERIENCE, newClientId, POSITIONS,
  sendApplication, subjectFor,
} from "@/lib/careers";
import { HumanCheck } from "@/components/admissions/HumanCheck";

// Job application form for /careers/. One request carries the answers and the CV.
// States: idle -> sending -> saved | failed (retry sends the same form again; the server
// recognises a repeat by its client id, so nothing is saved twice). Analytics events carry the
// post applied for or an HTTP status only, never anything the applicant typed.

const field =
  "w-full rounded-xl border border-line bg-canvas px-4 py-3 text-ink " +
  "placeholder:text-ink-soft/60 focus:border-primary focus-visible:outline-2 " +
  "focus-visible:outline-primary-deep focus-visible:outline-offset-2";
const labelCls = "block text-sm font-semibold text-ink";
const hintCls = "mt-1 text-sm text-ink-soft";
const primaryBtn =
  "inline-flex items-center justify-center gap-2 rounded-full bg-primary px-7 py-3.5 text-base " +
  "font-semibold text-canvas transition-colors hover:bg-primary-deep active:scale-[0.98] " +
  "disabled:cursor-wait disabled:opacity-70";
const quietBtn =
  "inline-flex items-center justify-center gap-1.5 rounded-full border border-primary/40 px-5 py-2.5 " +
  "text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-canvas";

const EMPTY = {
  name: "", phone: "", email: "", position: "", subject: "", qualifications: "",
  experience: "", location: "", note: "",
};
type Values = typeof EMPTY;
type State = "idle" | "sending" | "saved" | "failed";

function cleanPhone(raw: string): string | null {
  let d = raw.replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? d : null;
}

const sizeLabel = (n: number) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

export function CareersForm() {
  const [v, setV] = useState<Values>(EMPTY);
  const [cv, setCv] = useState<File | null>(null);
  const [cv2, setCv2] = useState<File | null>(null);
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot, hidden from people
  const [human, setHuman] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const [state, setState] = useState<State>("idle");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [failMsg, setFailMsg] = useState("");
  const [savedId, setSavedId] = useState("");
  const busy = useRef(false);
  const clientId = useRef<string>("");
  const doneRef = useRef<HTMLHeadingElement>(null);

  const subj = subjectFor(v.position);
  const set = (k: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setV((x) => ({ ...x, [k]: e.target.value }));
    if (state === "failed") setState("idle");
  };

  const pickFile = (which: "cv" | "cv2") => (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    e.target.value = ""; // the same file can be chosen again after removing it
    if (!f) return;
    const bad = cvProblem(f);
    if (bad) {
      setError(bad);
      return;
    }
    setError(null);
    (which === "cv" ? setCv : setCv2)(f);
  };

  /** Images are shrunk on the phone first; a PDF or Word file goes as it is. */
  const prepare = async (f: File): Promise<Blob> => {
    if (!f.type.startsWith("image/")) return f;
    const out = await shrinkImage(f, 2200, 0.85);
    return out;
  };

  const send = async () => {
    if (busy.current) return;
    busy.current = true;
    setState("sending");
    setProgress(0);
    setError(null);
    if (!clientId.current) clientId.current = newClientId();
    const phone = cleanPhone(v.phone)!;
    track("careers_attempt", v.position);
    try {
      const body = new FormData();
      const fields: Record<string, string> = {
        ...v, phone, subject: subj ? v.subject.trim() : "",
        consent: "true", consent_text: CAREERS_CONSENT_TEXT, source: visitSource(),
        client_id: clientId.current, ts: human ?? "", website,
      };
      for (const [k, val] of Object.entries(fields)) body.append(k, typeof val === "string" ? val.trim() : val);
      for (const [slot, f] of [["cv", cv], ["cv2", cv2]] as const) {
        if (!f) continue;
        const blob = await prepare(f);
        if (blob.size > CV_MAX_BYTES) throw new ApiError(`${f.name} is over 5 MB even after shrinking. Please choose a smaller file.`, 413);
        const name = blob === f ? f.name : f.name.replace(/\.[a-z0-9]+$/i, "") + ".jpg";
        body.append(slot, blob, name);
      }
      const res = await sendApplication(body, setProgress);
      setSavedId(res.id);
      setState("saved");
      track("careers_saved", v.position);
      requestAnimationFrame(() => doneRef.current?.focus());
    } catch (err) {
      const status = err instanceof ApiError ? err.status : -1;
      track("careers_save_failed", String(status));
      const message = err instanceof Error ? err.message : "Something went wrong.";
      if (status === 400 || status === 413) {
        // Something in the form to fix: say what, beside the button.
        setState("idle");
        setError(message);
      } else {
        setState("failed");
        setFailMsg(status === 429 ? message : "");
      }
    } finally {
      busy.current = false;
      setRound((n) => n + 1); // a human-check token works once
    }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (busy.current || state === "sending") return;
    if (!v.name.trim()) return setError("Please add your name.");
    if (!cleanPhone(v.phone)) return setError("Please check the mobile number. It should have 10 digits, like 94180 23454.");
    if (v.email.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email.trim())) return setError("Please check the email address, or leave it empty.");
    if (!v.position) return setError("Please choose the post you are interested in.");
    if (subj?.required && !v.subject.trim()) return setError("Please add the subject you teach.");
    if (!cv) return setError("Please attach your CV.");
    if (!consent) return setError("Please tick the box so we can keep your application.");
    void send();
  };

  const startAgain = () => {
    setV(EMPTY);
    setCv(null);
    setCv2(null);
    setConsent(false);
    setSavedId("");
    setState("idle");
    clientId.current = "";
  };

  if (state === "saved") {
    return (
      <div role="status" className="rounded-2xl border border-primary/30 bg-primary/5 p-6 md:p-7" data-testid="careers-saved">
        <h3 ref={doneRef} tabIndex={-1} className="flex items-center gap-2 font-display text-2xl text-primary outline-none">
          <Check aria-hidden size={24} strokeWidth={2} /> Saved by the school.
        </h3>
        <p className="mt-3 leading-relaxed text-ink">
          Thank you, {v.name.trim().split(/\s+/)[0]}. Your application and CV have reached the school office.
          Your reference is <strong className="font-semibold">{savedId}</strong>.
        </p>
        <p className="mt-2 leading-relaxed text-ink-soft">
          We read every application. If your experience fits a post, now or for the next session, the office will call
          you on {v.phone.trim()}. We keep applications on file for up to 12 months.
        </p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a
            href={whatsappHref(`Hello Kids Planet, I have applied online for a post (${v.position}). My reference is ${savedId}.`)}
            target="_blank"
            rel="noopener noreferrer"
            className={quietBtn}
          >
            <MessageCircle aria-hidden size={16} strokeWidth={1.75} /> Message the office on WhatsApp
          </a>
          <button type="button" onClick={startAgain} className="text-sm font-semibold text-primary underline underline-offset-4">
            Send another application
          </button>
        </div>
      </div>
    );
  }

  const sending = state === "sending";

  return (
    <form data-form="careers" data-private onSubmit={onSubmit} className="space-y-5" noValidate aria-busy={sending}>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="c_name" className={labelCls}>Your full name</label>
          <input id="c_name" name="name" autoComplete="name" value={v.name} onChange={set("name")} className={`mt-2 ${field}`} required aria-required />
        </div>
        <div>
          <label htmlFor="c_phone" className={labelCls}>Mobile number</label>
          <input id="c_phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" value={v.phone} onChange={set("phone")} className={`mt-2 ${field}`} placeholder="10 digit mobile number" required aria-required />
        </div>
      </div>

      <div>
        <label htmlFor="c_email" className={labelCls}>Email <span className="font-normal text-ink-soft">(optional)</span></label>
        <input id="c_email" name="email" type="email" autoComplete="email" value={v.email} onChange={set("email")} className={`mt-2 ${field}`} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="c_position" className={labelCls}>Post you are interested in</label>
          <select id="c_position" name="position" value={v.position} onChange={set("position")} className={`mt-2 ${field}`} required aria-required>
            <option value="">Choose a post</option>
            {POSITIONS.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="c_experience" className={labelCls}>Years of experience</label>
          <select id="c_experience" name="experience" value={v.experience} onChange={set("experience")} className={`mt-2 ${field}`}>
            <option value="">Choose</option>
            {EXPERIENCE.map((x) => <option key={x} value={x}>{x}</option>)}
          </select>
        </div>
      </div>

      {subj && (
        <div>
          <label htmlFor="c_subject" className={labelCls}>{subj.label}</label>
          <input id="c_subject" name="subject" value={v.subject} onChange={set("subject")} className={`mt-2 ${field}`} aria-describedby="c_subject_hint" required={subj.required} aria-required={subj.required} />
          <p id="c_subject_hint" className={hintCls}>{subj.hint}</p>
        </div>
      )}

      <div>
        <label htmlFor="c_qual" className={labelCls}>Qualifications</label>
        <input id="c_qual" name="qualifications" value={v.qualifications} onChange={set("qualifications")} className={`mt-2 ${field}`} placeholder="For example B.A., B.Ed. or D.El.Ed." aria-describedby="c_qual_hint" />
        <p id="c_qual_hint" className={hintCls}>Degrees and teaching qualifications, with the year if you like.</p>
      </div>

      <div>
        <label htmlFor="c_location" className={labelCls}>Where you live now</label>
        <input id="c_location" name="location" autoComplete="address-level2" value={v.location} onChange={set("location")} className={`mt-2 ${field}`} placeholder="Town or village" />
      </div>

      <div>
        <label htmlFor="c_note" className={labelCls}>A short note <span className="font-normal text-ink-soft">(optional)</span></label>
        <textarea id="c_note" name="note" rows={4} maxLength={1500} value={v.note} onChange={set("note")} className={`mt-2 ${field}`} placeholder="Where you have taught, which classes you enjoy, when you could join." />
      </div>

      <FilePick
        id="c_cv"
        label="Your CV"
        hint="PDF, Word (DOC or DOCX) or a clear photo of each page. Up to 5 MB."
        file={cv}
        onPick={pickFile("cv")}
        onClear={() => setCv(null)}
        disabled={sending}
      />
      <FilePick
        id="c_cv2"
        label="Another document (optional)"
        hint="For example certificates or a second page of your CV. Same types, up to 5 MB."
        file={cv2}
        onPick={pickFile("cv2")}
        onClear={() => setCv2(null)}
        disabled={sending}
      />

      {/* Honeypot: hidden from people, tempting to bots. */}
      <div className="hidden" aria-hidden>
        <label htmlFor="c_website">Website</label>
        <input id="c_website" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>

      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-canvas p-4">
        <input type="checkbox" name="consent" className="mt-1 h-5 w-5 shrink-0 accent-[#2d5016]" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        <span className="text-sm leading-relaxed text-ink">
          {CAREERS_CONSENT_TEXT}{" "}
          <Link href="/privacy/#job-applications" className="font-semibold text-primary underline underline-offset-4">
            How we look after your details
          </Link>
        </span>
      </label>

      <HumanCheck onToken={setHuman} resetKey={round} />

      {error && (
        <p role="alert" className="rounded-xl border border-gold bg-gold/10 px-4 py-3 text-sm font-medium text-ink">
          {error}
        </p>
      )}

      {state === "failed" && (
        <div role="alert" className="rounded-xl border border-gold bg-gold/10 p-4 text-sm leading-relaxed text-ink" data-testid="careers-failed">
          <p className="font-semibold">Your application did not reach the school office.</p>
          <p className="mt-1">
            {failMsg || "This is usually the connection. Nothing you typed is lost: please try again."} You can also call
            the office, or send your CV on WhatsApp.
          </p>
          <div className="mt-3 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => void send()}
              className="inline-flex items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-canvas hover:bg-primary-deep"
            >
              Try again
            </button>
            <a href={telHref} className={quietBtn}>
              <Phone aria-hidden size={15} strokeWidth={1.75} /> Call {SCHOOL.phoneDisplay}
            </a>
            <a
              href={whatsappHref("Hello Kids Planet, I would like to apply to work at the school. I am sending my CV.")}
              target="_blank"
              rel="noopener noreferrer"
              className={quietBtn}
            >
              <MessageCircle aria-hidden size={15} strokeWidth={1.75} /> WhatsApp {SCHOOL.whatsappDisplay}
            </a>
          </div>
        </div>
      )}

      <div>
        <button type="submit" disabled={sending} className={`${primaryBtn} w-full sm:w-auto`}>
          {sending ? <Loader2 aria-hidden size={18} className="animate-spin" /> : <Send aria-hidden size={18} strokeWidth={1.75} />}
          {sending ? (progress > 0 && progress < 99 ? `Sending… ${progress}%` : "Sending…") : "Send my application"}
        </button>
        <p className="mt-3 text-xs leading-relaxed text-ink-soft">
          Your application goes straight to the school office over a secure connection. CVs are never public.
        </p>
      </div>
    </form>
  );
}

function FilePick({
  id, label, hint, file, onPick, onClear, disabled,
}: {
  id: string;
  label: string;
  hint: string;
  file: File | null;
  onPick: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClear: () => void;
  disabled: boolean;
}) {
  return (
    <div>
      <p className={labelCls} id={`${id}_label`}>{label}</p>
      <p className={hintCls} id={`${id}_hint`}>{hint}</p>
      {file ? (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-line bg-canvas px-4 py-3">
          <span className="flex min-w-0 items-center gap-2 text-sm text-ink">
            <Check aria-hidden size={16} className="shrink-0 text-primary" />
            <span className="truncate">{file.name}</span>
            <span className="shrink-0 text-ink-soft">({sizeLabel(file.size)})</span>
          </span>
          <button
            type="button"
            onClick={onClear}
            disabled={disabled}
            aria-label={`Remove ${file.name}`}
            className="inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1.5 text-sm font-semibold text-primary hover:bg-primary/10"
          >
            <X aria-hidden size={15} /> Remove
          </button>
        </div>
      ) : (
        <label
          className={`mt-3 inline-flex cursor-pointer items-center gap-2 rounded-full border border-primary/40 px-5 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-canvas focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary-deep ${disabled ? "pointer-events-none opacity-60" : ""}`}
        >
          <FileUp aria-hidden size={16} strokeWidth={1.75} />
          Choose a file
          <input
            id={id}
            type="file"
            accept={CV_ACCEPT}
            className="sr-only"
            onChange={onPick}
            aria-labelledby={`${id}_label`}
            aria-describedby={`${id}_hint`}
            disabled={disabled}
          />
        </label>
      )}
    </div>
  );
}
