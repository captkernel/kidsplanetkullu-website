"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Loader2, MessageCircle, Phone } from "lucide-react";
import {
  admissionsOnline, ageGuidance, api, ApiError, CLASSES, clearSaved, CONSENT_TEXT, DETAILS_OPEN,
  loadSaved, loadSession, MIN_PASSWORD, saveSaved, saveSession, takePrefill, visitSource,
  type AccountData, type Application, type Details, type Saved, type UploadedFile,
} from "@/lib/admissions";
import { SCHOOL } from "@/lib/constants";
import { VISIT_LINE } from "@/lib/admissionsFacts";
import { telHref, whatsappHref } from "@/lib/links";
import { sessionId, track } from "@/lib/track";
import { lastingId } from "@/lib/consent";
import { ApplyDetails } from "./ApplyDetails";
import { GoogleButton, googleOn } from "./GoogleButton";
import { HumanCheck } from "./HumanCheck";
import { PasswordField } from "./PasswordField";

const field =
  "w-full rounded-xl border border-line bg-canvas px-4 py-3 text-ink " +
  "placeholder:text-ink-soft/60 focus:border-primary focus-visible:outline-2 " +
  "focus-visible:outline-primary-deep focus-visible:outline-offset-2";
const labelCls = "block text-sm font-semibold text-ink";
const hintCls = "mt-1 text-sm text-ink-soft";
const primaryBtn =
  "inline-flex items-center justify-center gap-2 rounded-full bg-primary px-7 py-3.5 text-base " +
  "font-semibold text-canvas transition-colors hover:bg-primary-deep active:scale-[0.98] " +
  "disabled:cursor-not-allowed disabled:opacity-60";
const quietBtn =
  "inline-flex items-center justify-center gap-2 rounded-full border border-primary/40 px-6 py-3 " +
  "text-base font-semibold text-primary transition-colors hover:bg-primary hover:text-canvas";

const EMPTY_START = { child_name: "", child_dob: "", class_sought: "", parent_name: "", phone: "" };

// Step 1 answers are kept on this phone until the form is saved with the school, so
// opening another page (or the privacy notice) no longer wipes what a parent typed.
const DRAFT_KEY = "kp_apply_draft";
type Draft = { start: typeof EMPTY_START; email?: string; at: number };
function loadDraft(): Draft | null {
  try {
    const d = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null") as Draft | null;
    if (!d || Date.now() - d.at > 30 * 864e5) return null; // same 30 days as an unsent form
    return d;
  } catch {
    return null;
  }
}
function saveDraft(d: Draft | null) {
  try {
    if (d) localStorage.setItem(DRAFT_KEY, JSON.stringify(d));
    else localStorage.removeItem(DRAFT_KEY);
  } catch {
    // Private mode or storage blocked: the form still works, it just is not kept.
  }
}

// Name and email from a Google sign-in token, read on the phone only, to fill the form.
// Nothing is trusted or sent from it here; the server checks Google tokens when it uses them.
function googleProfile(credential: string): { name: string; email: string } {
  try {
    const part = credential.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(
      atob(part).split("").map((c) => "%" + c.charCodeAt(0).toString(16).padStart(2, "0")).join("")
    );
    const p = JSON.parse(json) as { name?: string; email?: string };
    return { name: p.name || "", email: p.email || "" };
  } catch {
    return { name: "", email: "" };
  }
}

export function ApplyForm() {
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState<Saved | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [start, setStart] = useState(EMPTY_START);
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot, hidden from people
  const [details, setDetails] = useState<Details>({});
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [visit, setVisit] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");
  const [session, setSession] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [newPassword2, setNewPassword2] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [human, setHuman] = useState<string | null>(null);
  const [humanRound, setHumanRound] = useState(0);
  const [phoneFromProfile, setPhoneFromProfile] = useState(false);
  const [restored, setRestored] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [fromGoogle, setFromGoogle] = useState("");
  const top = useRef<HTMLDivElement>(null);

  // Keep step 1 on this phone as it is typed, until the school has it.
  useEffect(() => {
    if (!ready || saved) return;
    const any = Object.values(start).some((v) => v.trim() !== "");
    saveDraft(any ? { start, email: details.email || "", at: Date.now() } : null);
  }, [ready, saved, start, details.email]);

  const fillFromGoogle = (credential: string) => {
    const g = googleProfile(credential);
    if (!g.name && !g.email) return setError("Google did not share your name. Please type it in.");
    setStart((v) => ({ ...v, parent_name: v.parent_name || g.name }));
    if (g.email) setDetails((d) => ({ ...d, email: d.email || g.email }));
    setFromGoogle(g.email || g.name);
    track("apply_google_fill", "apply");
  };

  const startAgain = () => {
    saveDraft(null);
    setStart(EMPTY_START);
    setDetails({});
    setConsent(false);
    setRestored(false);
    setFromGoogle("");
  };

  // Pick up where this phone left off, or open the form a signed-in parent chose
  // on their profile page (?ref=...), or start a fresh one for another child (?new=1).
  useEffect(() => {
    if (!admissionsOnline) {
      setReady(true);
      return;
    }
    const q = new URLSearchParams(window.location.search);
    const sess = loadSession();
    setSession(sess);
    const wanted = (q.get("ref") || "").toUpperCase();
    const s: Saved | null =
      wanted && sess ? { ref: wanted, token: sess } : q.get("new") ? null : loadSaved();
    if (!s) {
      // Answers typed earlier on this phone, before the form was saved.
      const draft = q.get("new") ? null : loadDraft();
      if (draft) {
        setStart({ ...EMPTY_START, ...draft.start });
        if (draft.email) setDetails((d) => ({ ...d, email: d.email || draft.email }));
        setRestored(true);
      }
      // A child chosen on the profile page arrives already filled in.
      const pre = takePrefill();
      if (pre) {
        setStart((v) => ({ ...v, child_name: pre.child_name || v.child_name, child_dob: pre.child_dob || v.child_dob, class_sought: pre.class_sought || v.class_sought }));
      }
      // A signed-in parent does not retype their own name and number.
      if (sess) {
        api<AccountData>("GET", "/api/account", { token: sess })
          .then(({ account }) => {
            setStart((v) => ({ ...v, parent_name: v.parent_name || account.name, phone: v.phone || account.phone }));
            setPhoneFromProfile(!!account.phone);
          })
          .catch(() => setSession(null))
          .finally(() => setReady(true));
      } else {
        setReady(true);
      }
      return;
    }
    api<{ application: Application }>("GET", `/api/applications/${s.ref}`, { token: s.token })
      .then(({ application: a }) => {
        setSaved(s);
        setStart({
          child_name: a.child_name, child_dob: a.child_dob, class_sought: a.class_sought,
          parent_name: a.parent_name, phone: a.phone,
        });
        setConsent(true);
        setDetails(a.details || {});
        setFiles(a.files || []);
        setVisit(a.visit_pref || "");
        setMessage(a.message || "");
        setStatus(a.status);
        if (a.status !== "started") setDone(true);
      })
      .catch((e: ApiError) => {
        if ((e.status === 401 || e.status === 404) && !wanted) clearSaved();
      })
      .finally(() => setReady(true));
  }, []);

  // Where a parent stops (27 Nov 2026). Logs each step reached, and on leaving the page before
  // sending: the step and the NAME of the last field touched. Never what was typed.
  const doneRef = useRef(done);
  const lastField = useRef("");
  const left = useRef(false);
  doneRef.current = done;
  useEffect(() => {
    if (!ready || done) return;
    lastField.current = "";
    track("apply_view", "child");
  }, [ready, done]);
  useEffect(() => {
    const onFocus = (e: FocusEvent) => {
      const el = e.target as HTMLInputElement | null;
      const key = el?.name || el?.id || "";
      if (el?.closest?.("form") && key) lastField.current = key;
    };
    const onLeave = () => {
      if (doneRef.current || left.current) return;
      left.current = true;
      track("apply_leave", `child:${lastField.current || "-"}`);
    };
    const onVis = () => {
      if (document.visibilityState === "hidden") onLeave();
      else left.current = false; // came back: a later exit counts again
    };
    document.addEventListener("focusin", onFocus);
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pagehide", onLeave);
    return () => {
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pagehide", onLeave);
    };
  }, []);

  const setS = (k: keyof typeof EMPTY_START) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setStart((v) => ({ ...v, [k]: e.target.value }));
  async function run(fn: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
      setHumanRound((n) => n + 1); // a human-check token works once
    } finally {
      setBusy(false);
    }
  }

  // One short page: save it, then send it. If the signal drops between the two, the office still
  // has the form as "not sent" and pressing the button again finishes the job.
  const submitStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!start.child_name.trim()) return setError("Please add your child's name.");
    if (!start.child_dob) return setError("Please add your child's date of birth.");
    if (!start.class_sought) return setError("Please choose the class you are applying for.");
    if (!start.parent_name.trim()) return setError("Please add your own name.");
    if (!/^[6-9]\d{9}$/.test(start.phone.replace(/\D/g, "").slice(-10)))
      return setError("Please add a 10 digit mobile number.");
    if (!consent) return setError("Please tick the box so we can keep your details.");
    run(async () => {
      let mine = saved;
      if (mine) {
        await api("PATCH", `/api/applications/${mine.ref}`, {
          token: mine.token,
          body: { child_name: start.child_name, child_dob: start.child_dob, class_sought: start.class_sought, parent_name: start.parent_name },
        });
      } else {
        const r = await api<{ ref: string; token?: string }>("POST", "/api/applications", {
          token: session ?? undefined,
          body: {
            ...start, consent: true, consent_text: CONSENT_TEXT, source: visitSource(), website, ts: human,
            // This visit, so the office can see how the family found the school (privacy page says so).
            // The lasting id is only there if the parent chose Allow.
            pulse_session: sessionId(), pulse_vid: lastingId(),
          },
        });
        if (!r.token) throw new Error("Could not save just now. Please call the school office.");
        mine = { ref: r.ref, token: r.token };
        saveSaved(mine);
        setSaved(mine);
        saveDraft(null); // the school has it now; nothing left to keep on the phone
        track("apply_start", start.class_sought);
      }
      if (details.email) await api("PATCH", `/api/applications/${mine.ref}`, { token: mine.token, body: { details: { email: details.email } } });
      await api("POST", `/api/applications/${mine.ref}/submit`, { token: mine.token, body: { declared: true } });
      track("apply_submit", start.class_sought);
      setStatus("submitted");
      setDone(true);
      top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  // After sending: one password turns this phone-only form into a parent account.
  const createAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!saved) return;
    if (newPassword.length < MIN_PASSWORD) return setError(`Please choose a password of at least ${MIN_PASSWORD} characters.`);
    if (newPassword !== newPassword2) return setError("The two passwords are not the same. Please type them again.");
    run(async () => {
      const r = await api<{ session: string }>("POST", "/api/account/register", {
        body: { ref: saved.ref, phone: start.phone, password: newPassword, email: newEmail, name: start.parent_name, ts: human },
      });
      saveSession(r.session);
      setSession(r.session);
      setNewPassword("");
      setNewPassword2("");
      track("account_create", "after apply");
    });
  };

  const startAnother = () => {
    clearSaved();
    saveDraft(null);
    setSaved(null);
    setDone(false);
    setStart({ ...EMPTY_START, parent_name: start.parent_name, phone: start.phone });
    // A new child starts clean; only the family's email carries over.
    setDetails((d) => (d.email ? { email: d.email } : {}));
    setVisit("");
    setMessage("");
    setStatus("");
    setFiles([]);
    setConsent(false);
    setError(null);
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // ---------------------------------------------------------------- views

  if (!admissionsOnline) {
    return (
      <div>
        <h2 className="font-display text-2xl md:text-3xl">The online form opens shortly.</h2>
        <p className="mt-4 leading-relaxed text-ink-soft">
          Until then, call or message the school office and we will take your
          child&rsquo;s details over the phone. {VISIT_LINE}
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <a href={telHref} className={primaryBtn}>
            <Phone size={18} strokeWidth={1.75} /> Call {SCHOOL.phoneDisplay}
          </a>
          <a
            href={whatsappHref("Hello Kids Planet, I would like to apply for admission.")}
            target="_blank"
            rel="noopener noreferrer"
            className={quietBtn}
          >
            <MessageCircle size={18} strokeWidth={1.75} /> WhatsApp
          </a>
        </div>
      </div>
    );
  }

  if (!ready) {
    return (
      <p className="flex items-center gap-2 text-ink-soft">
        <Loader2 size={18} className="animate-spin" /> Opening the form...
      </p>
    );
  }

  if (done && saved) {
    return (
      <div ref={top}>
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary text-canvas">
          <Check size={24} strokeWidth={2} />
        </span>
        <h2 className="mt-5 font-display text-3xl md:text-4xl">
          Thank you. We have {start.child_name.split(" ")[0] || "your child"}&rsquo;s application.
        </h2>
        <p className="mt-5 text-sm font-semibold uppercase tracking-[0.18em] text-ink-soft">Your reference</p>
        <p className="mt-1 font-display text-4xl tracking-wide text-primary" data-testid="ref">{saved.ref}</p>
        <p className="mt-2 text-sm text-ink-soft">
          Please note this down or take a screenshot. You will need it with your phone number to check progress.
        </p>
        {DETAILS_OPEN.includes(status) && (
          <div className="mt-8">
            <ApplyDetails
              saved={saved} details={details} onDetails={setDetails} files={files} onFiles={setFiles}
              visit={visit} message={message} onVisit={(v, m) => { setVisit(v); setMessage(m); }}
            />
          </div>
        )}
        <h3 className="mt-10 font-display text-2xl">What happens next</h3>
        <ol className="mt-4 space-y-3 leading-relaxed text-ink">
          <li><span className="text-gold">✦</span> The office will call you to fix a time to visit.</li>
          <li><span className="text-gold">✦</span> You see the classrooms and meet a teacher.</li>
          <li><span className="text-gold">✦</span> Bring the original documents on the visit. The seat is confirmed at the office.</li>
        </ol>
        {session ? (
          <p className="mt-8 rounded-xl border border-line bg-canvas px-4 py-3 text-ink">
            This application is in your parent profile.{" "}
            <Link href="/parent/" className="font-semibold text-primary underline underline-offset-4">
              Open my profile
            </Link>
          </p>
        ) : (
          <form onSubmit={createAccount} className="mt-8 rounded-xl border border-line bg-canvas p-5" noValidate>
            <h3 className="font-display text-xl">Make this your parent profile</h3>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              This phone remembers your form. To add details from another phone too, choose
              a password and sign in there with your mobile number.
            </p>
            <div className="mt-4 space-y-4">
              <PasswordField id="new_password" label="Choose a password" value={newPassword} onChange={setNewPassword} autoComplete="new-password" guide />
              <PasswordField id="new_password2" label="Type it once more" value={newPassword2} onChange={setNewPassword2} autoComplete="new-password" />
              <div>
                <label htmlFor="new_email" className={labelCls}>Email</label>
                <input id="new_email" type="email" autoComplete="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} className={`mt-2 ${field}`} placeholder="Only if you use one. You can sign in with it too." />
              </div>
              <HumanCheck onToken={setHuman} resetKey={humanRound} />
            </div>
            <ErrorLine error={error} />
            <button type="submit" disabled={busy} className={`${quietBtn} mt-4`}>
              {busy ? <Loader2 size={18} className="animate-spin" /> : null}
              Create my profile
            </button>
          </form>
        )}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a
            href={whatsappHref(`Hello Kids Planet, I have applied online for ${start.class_sought}. My reference is ${saved.ref}.`)}
            target="_blank"
            rel="noopener noreferrer"
            className={primaryBtn}
          >
            <MessageCircle size={18} strokeWidth={1.75} /> Message the office on WhatsApp
          </a>
          <Link href={`/admissions/status/?ref=${saved.ref}`} className={quietBtn}>
            Check progress
          </Link>
        </div>
        <button type="button" onClick={startAnother} className="mt-8 text-sm font-semibold text-primary underline underline-offset-4">
          Apply for another child
        </button>
      </div>
    );
  }

  const guidance = ageGuidance(start.child_dob, start.class_sought);

  return (
    <div ref={top} className="scroll-mt-28">
      {saved && <p className="text-sm text-ink-soft">Saved as <strong className="text-ink">{saved.ref}</strong>, not sent yet.</p>}
        <form onSubmit={submitStart} className="mt-2 space-y-5" noValidate>
          {restored && !saved && (
            <p className="rounded-xl border border-line bg-canvas px-4 py-3 text-sm text-ink" data-testid="draft-restored">
              We kept what you typed last time on this phone.{" "}
              <button type="button" onClick={startAgain} className="font-semibold text-primary underline underline-offset-4">
                Start again
              </button>
            </p>
          )}
          {googleOn && !saved && !session && (
            <div data-testid="apply-google">
              {fromGoogle ? (
                <p className="flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/5 px-4 py-3 text-sm text-ink">
                  <Check size={16} className="text-primary" /> Filled in from Google ({fromGoogle}). Please check it below.
                </p>
              ) : (
                <>
                  <GoogleButton onCredential={fillFromGoogle} label="continue_with" />
                  <p className={hintCls}>Fills in your name and email. You add your child and mobile number.</p>
                </>
              )}
            </div>
          )}
          <div>
            <label htmlFor="child_name" className={labelCls}>Child&rsquo;s full name</label>
            <input id="child_name" value={start.child_name} onChange={setS("child_name")} className={`mt-2 ${field}`} placeholder="As on the birth certificate" autoComplete="off" />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="child_dob" className={labelCls}>Date of birth</label>
              <input id="child_dob" type="date" value={start.child_dob} onChange={setS("child_dob")} className={`mt-2 ${field}`} />
            </div>
            <div>
              <label htmlFor="class_sought" className={labelCls}>Class applying for</label>
              <select id="class_sought" value={start.class_sought} onChange={setS("class_sought")} className={`mt-2 ${field}`}>
                <option value="">Select a class</option>
                {CLASSES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          {guidance && (
            <p className={`rounded-xl border px-4 py-3 text-sm leading-relaxed ${guidance.mismatch ? "border-gold bg-gold/10 text-ink" : "border-line bg-canvas text-ink-soft"}`} data-testid="age-note">
              {guidance.text}
            </p>
          )}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="parent_name" className={labelCls}>Your name</label>
              <input id="parent_name" value={start.parent_name} onChange={setS("parent_name")} className={`mt-2 ${field}`} placeholder="Parent or guardian" autoComplete="name" />
            </div>
            <div>
              <label htmlFor="phone" className={labelCls}>Mobile number</label>
              <input id="phone" type="tel" inputMode="numeric" value={start.phone} onChange={setS("phone")} className={`mt-2 ${field}`} placeholder="10 digit mobile number" autoComplete="tel" disabled={!!saved || phoneFromProfile} />
              {(saved || phoneFromProfile) && <p className={hintCls}>To change the number, call the office.</p>}
            </div>
          </div>
          {/* Honeypot: hidden from people, tempting to bots. */}
          <div className="hidden" aria-hidden>
            <label htmlFor="website">Website</label>
            <input id="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
          </div>
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-canvas p-4">
            <input type="checkbox" className="mt-1 h-5 w-5 accent-[#2d5016]" checked={consent} onChange={(e) => setConsent(e.target.checked)} disabled={!!saved} />
            <span className="text-sm leading-relaxed text-ink">
              {CONSENT_TEXT}{" "}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault(); // inside the label: do not tick the box
                  setShowPrivacy((v) => !v);
                }}
                aria-expanded={showPrivacy}
                aria-controls="privacy-summary"
                className="font-semibold text-primary underline underline-offset-4"
              >
                How we look after your details
              </button>
            </span>
          </label>
          {showPrivacy && (
            <div id="privacy-summary" className="rounded-xl border border-line bg-canvas p-4 text-sm leading-relaxed text-ink" data-testid="privacy-summary">
              <ul className="space-y-2">
                <li><span className="text-gold">✦</span> Only the school office and the Principal see your form. We never sell or share it, or use it for advertising.</li>
                <li><span className="text-gold">✦</span> We do not ask for Aadhaar, bank details or any fee online.</li>
                <li><span className="text-gold">✦</span> A form you do not send is deleted after 30 days. If your child does not join, everything is deleted within 90 days.</li>
                <li><span className="text-gold">✦</span> Until you press Send, your answers stay on this phone only.</li>
              </ul>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                <button type="button" onClick={() => setShowPrivacy(false)} className="font-semibold text-primary underline underline-offset-4">
                  Close
                </button>
                <Link href="/privacy/" target="_blank" className="font-semibold text-primary underline underline-offset-4">
                  Read the full notice
                </Link>
              </div>
            </div>
          )}
          {!saved && !session && <HumanCheck onToken={setHuman} resetKey={humanRound} />}
          <ErrorLine error={error} />
          <button type="submit" disabled={busy} className={`${primaryBtn} w-full sm:w-auto`}>
            {busy ? <Loader2 size={18} className="animate-spin" /> : null}
            Send my application <ArrowRight size={18} strokeWidth={1.75} />
          </button>
          <p className="text-sm text-ink-soft">
            That is all we need to begin. By sending, you confirm these details are correct. You can add
            everything else afterwards, today or later. The seat is confirmed at the school office.
            {!session && (
              <>
                {" "}Already have a parent profile?{" "}
                <Link href="/parent/" className="font-semibold text-primary underline underline-offset-4">Sign in</Link>
              </>
            )}
          </p>
        </form>
    </div>
  );
}

function ErrorLine({ error }: { error: string | null }) {
  if (!error) return null;
  return (
    <p role="alert" className="rounded-xl border border-gold bg-gold/10 px-4 py-3 text-sm font-medium text-ink">
      {error}
    </p>
  );
}
