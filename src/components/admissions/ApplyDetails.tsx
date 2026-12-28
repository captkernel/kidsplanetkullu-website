"use client";

import { useRef, useState } from "react";
import { Check, ChevronDown, FileUp, Loader2, Trash2 } from "lucide-react";
import { api, DOC_KINDS, shrinkImage, uploadFile, type Details, type Saved, type UploadedFile } from "@/lib/admissions";
import {
  DECLARATION, HEARD_FROM, PARTS, partDone, partProblem, PERMISSIONS, TERMS_VERSION, type Field, type Part,
} from "@/lib/admissionDetails";
import { track } from "@/lib/track";

const input =
  "mt-2 w-full rounded-xl border border-line bg-canvas px-4 py-3 text-ink placeholder:text-ink-soft/60 " +
  "focus:border-primary focus-visible:outline-2 focus-visible:outline-primary-deep focus-visible:outline-offset-2";
const labelCls = "block text-sm font-semibold text-ink";
const saveBtn =
  "inline-flex items-center justify-center gap-2 rounded-full bg-primary px-7 py-3 text-base font-semibold text-canvas " +
  "transition-colors hover:bg-primary-deep disabled:cursor-not-allowed disabled:opacity-60";
const VISIT_TIMES = ["A weekday morning", "A weekday afternoon", "A Saturday morning", "Please call me to fix a time"];

type Props = {
  saved: Saved;
  details: Details;
  onDetails: (d: Details) => void;
  files: UploadedFile[];
  onFiles: (f: UploadedFile[]) => void;
  visit: string;
  message: string;
  onVisit: (visit: string, message: string) => void;
};

/** The rest of the admission form, in small parts. Each saves by itself, so a parent can stop anywhere. */
export function ApplyDetails({ saved, details, onDetails, files, onFiles, visit, message, onVisit }: Props) {
  const [open, setOpen] = useState<string | null>(null);
  const [form, setForm] = useState<Details>(details);
  const [visitForm, setVisitForm] = useState({ visit, message });
  const [agreed, setAgreed] = useState(!!details.terms);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const [error, setError] = useState("");
  const list = useRef<HTMLUListElement>(null);

  const done: Record<string, boolean> = {
    ...Object.fromEntries(PARTS.map((p) => [p.id, partDone(p, details)])),
    documents: files.length > 0,
    visit: !!visit,
    terms: !!details.terms,
  };
  const count = Object.values(done).filter(Boolean).length;
  const total = Object.keys(done).length;

  const toggle = (id: string) => {
    setError("");
    setForm(details); // an unsaved part goes back to what the school has
    setVisitForm({ visit, message });
    setOpen((o) => (o === id ? null : id));
  };

  async function save(section: string, body: Record<string, unknown>, after: () => void) {
    setBusy(true);
    setError("");
    try {
      await api("PATCH", `/api/applications/${saved.ref}`, { token: saved.token, body: { ...body, section } });
      after();
      track("apply_step", `details:${section}`);
      setOpen(null);
      list.current?.querySelector<HTMLElement>(`[data-part="${section}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    } catch (e) {
      setError(e instanceof Error ? e.message : "That did not save. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const savePart = (p: Part) => (e: React.FormEvent) => {
    e.preventDefault();
    const problem = partProblem(p, form);
    if (problem) return setError(problem);
    const mine = Object.fromEntries(p.groups.flatMap((g) => g.fields).map((f) => [f.key, form[f.key] || ""]));
    save(p.id, { details: mine }, () => onDetails({ ...details, ...mine }));
  };

  async function addFile(kind: string, file: File | undefined) {
    if (!file) return;
    setError("");
    setUploading(kind);
    try {
      const blob = await shrinkImage(file);
      if (blob.size > 4 * 1024 * 1024) throw new Error("That file is over 4 MB. A phone photo of the page works better.");
      onFiles([...files, await uploadFile(saved.ref, saved.token, kind, blob, file.name)]);
      track("apply_step", "details:documents");
    } catch (e) {
      setError(e instanceof Error ? e.message : "That file did not upload. Please try again.");
    } finally {
      setUploading(null);
    }
  }
  async function removeFile(id: string) {
    setError("");
    try {
      await api("DELETE", `/api/applications/${saved.ref}/files/${id}`, { token: saved.token });
      onFiles(files.filter((f) => f.id !== id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not remove that file.");
    }
  }

  const problem = error && (
    <p role="alert" className="rounded-xl border border-gold bg-gold/10 px-4 py-3 text-sm font-medium text-ink">{error}</p>
  );
  const button = (
    <button type="submit" disabled={busy} className={saveBtn}>
      {busy && <Loader2 size={18} className="animate-spin" />} Save
    </button>
  );
  const row = (id: string, title: string, about: string, body: React.ReactNode) => (
    <li key={id} data-part={id} className="border-b border-line last:border-0">
      <button type="button" onClick={() => toggle(id)} aria-expanded={open === id} aria-controls={`part-${id}`} className="flex w-full items-center gap-3 px-4 py-4 text-left sm:px-5">
        <span aria-hidden className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${done[id] ? "border-primary bg-primary text-canvas" : "border-line bg-canvas"}`}>
          {done[id] && <Check size={16} strokeWidth={2.5} />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-ink">{title}</span>
          <span className="block text-sm text-ink-soft">{about}</span>
        </span>
        <span className="shrink-0 text-sm font-semibold text-primary">{done[id] ? "Added" : "Add"}</span>
        <ChevronDown aria-hidden size={18} className={`shrink-0 text-ink-soft transition-transform ${open === id ? "rotate-180" : ""}`} />
      </button>
      {open === id && <div id={`part-${id}`} className="px-4 pb-6 sm:px-5">{body}</div>}
    </li>
  );

  return (
    <section aria-labelledby="rest-title" data-testid="apply-details">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id="rest-title" className="font-display text-2xl">Add the rest when it suits you</h3>
        <p className="text-sm font-semibold text-primary" data-testid="parts-count">{count} of {total} added</p>
      </div>
      <p className="mt-2 leading-relaxed text-ink-soft">
        Do a part now, or come back any day before admission. Each part saves by itself. Leave blank anything you would rather tell us in person.
      </p>
      <ul ref={list} className="mt-5 overflow-hidden rounded-2xl border border-line bg-surface">
        {PARTS.map((p) => row(p.id, p.title, p.about, (
          <form onSubmit={savePart(p)} className="space-y-6" noValidate>
            {p.groups.map((g, i) => (
              <fieldset key={i}>
                {g.heading && <legend className="mb-3 font-display text-lg text-primary">{g.heading}</legend>}
                <div className="grid gap-4 sm:grid-cols-2">
                  {g.fields.filter((f) => !f.when || form[f.when[0]] === f.when[1]).map((f) => (
                    <div key={f.key} className={f.half ? "" : "sm:col-span-2"}>
                      <Answer f={f} value={form[f.key] || ""} set={(v) => setForm((d) => ({ ...d, [f.key]: v }))} />
                    </div>
                  ))}
                </div>
              </fieldset>
            ))}
            {problem}
            {button}
          </form>
        )))}

        {row("documents", "Photos of documents", "Birth certificate, child's photo, last report card", (
          <div className="space-y-4">
            {DOC_KINDS.map((d) => (
              <div key={d.kind} className="rounded-xl border border-line p-4">
                <p className="font-semibold text-ink">{d.label}</p>
                <p className="mt-1 text-sm text-ink-soft">{d.hint}</p>
                {files.filter((f) => f.kind === d.kind).map((f) => (
                  <div key={f.id} className="mt-3 flex items-center justify-between gap-3 rounded-lg bg-canvas px-3 py-2 text-sm">
                    <span className="flex min-w-0 items-center gap-2 text-ink">
                      <Check size={16} className="shrink-0 text-primary" /><span className="truncate">{f.filename || "Uploaded file"}</span>
                    </span>
                    <button type="button" onClick={() => removeFile(f.id)} className="inline-flex shrink-0 items-center gap-1 font-semibold text-primary" aria-label={`Remove ${f.filename || d.label}`}>
                      <Trash2 size={15} strokeWidth={1.75} /> Remove
                    </button>
                  </div>
                ))}
                <label className={`mt-3 inline-flex cursor-pointer items-center gap-2 rounded-full border border-primary/40 px-5 py-2.5 text-sm font-semibold text-primary focus-within:outline-2 focus-within:outline-primary-deep hover:bg-primary hover:text-canvas ${uploading ? "pointer-events-none opacity-60" : ""}`}>
                  {uploading === d.kind ? <Loader2 size={16} className="animate-spin" /> : <FileUp size={16} strokeWidth={1.75} />}
                  {uploading === d.kind ? "Uploading..." : "Take a photo or choose a file"}
                  <input type="file" accept="image/*,application/pdf" className="sr-only" data-kind={d.kind} onChange={(e) => { addFile(d.kind, e.target.files?.[0]); e.target.value = ""; }} />
                </label>
              </div>
            ))}
            <p className="text-sm leading-relaxed text-ink-soft">
              Please do not add Aadhaar here. Bring Aadhaar copies of the child, father and mother, and passport-size photos of all three, to the school.
            </p>
            {problem}
          </div>
        ))}

        {row("visit", "Your visit", "When you would like to come, and any questions", (
          <form
            className="space-y-4"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              const heard = { heard_from: form.heard_from || "" };
              save("visit", { visit_pref: visitForm.visit, message: visitForm.message, details: heard }, () => {
                onVisit(visitForm.visit, visitForm.message);
                onDetails({ ...details, ...heard });
              });
            }}
          >
            <div>
              <label htmlFor="visit" className={labelCls}>When would you like to visit?</label>
              <select id="visit" value={visitForm.visit} onChange={(e) => setVisitForm((v) => ({ ...v, visit: e.target.value }))} className={input}>
                <option value="">Select</option>
                {[...new Set([visitForm.visit, ...VISIT_TIMES])].filter(Boolean).map((v) => <option key={v} value={v}>{v}</option>)}
              </select>
              <p className="mt-1 text-sm text-ink-soft">The office will call to confirm the day and time.</p>
            </div>
            <div>
              <label htmlFor="message" className={labelCls}>Anything you would like to ask or tell us</label>
              <textarea id="message" rows={3} value={visitForm.message} onChange={(e) => setVisitForm((v) => ({ ...v, message: e.target.value }))} className={`${input} resize-y`} />
            </div>
            <div>
              <label htmlFor="heard_from" className={labelCls}>How did you hear about Kids Planet?</label>
              <select id="heard_from" value={form.heard_from || ""} onChange={(e) => setForm((d) => ({ ...d, heard_from: e.target.value }))} className={input}>
                <option value="">Select</option>
                {[...new Set([form.heard_from || "", ...HEARD_FROM])].filter(Boolean).map((v) => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>
            {problem}
            {button}
          </form>
        ))}

        {row("terms", "Permissions and declaration", "Read and agree, here or at the school", (
          <form
            className="space-y-4 text-sm leading-relaxed text-ink"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (!agreed) return setError("Tick the box if you agree. You can also leave this and sign at the school.");
              save("terms", { details: { terms: TERMS_VERSION } }, () => onDetails({ ...details, terms: TERMS_VERSION }));
            }}
          >
            <div>
              <p className="font-semibold">We agree that:</p>
              <ul className="mt-2 list-disc space-y-1.5 pl-5">{PERMISSIONS.map((t) => <li key={t}>{t}</li>)}</ul>
            </div>
            <div>
              <p className="font-semibold">We, the parents or guardian of this child, declare that:</p>
              <ol className="mt-2 list-decimal space-y-1.5 pl-5">{DECLARATION.map((t) => <li key={t}>{t}</li>)}</ol>
            </div>
            <p className="text-ink-soft">
              If you do not agree to any part, leave this and speak to the office. You will sign the printed form at the school, with the age undertaking for Pre-Nursery to Class 1.
            </p>
            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-canvas p-4">
              <input type="checkbox" className="mt-0.5 h-5 w-5 accent-[#2d5016]" checked={agreed} disabled={!!details.terms} onChange={(e) => setAgreed(e.target.checked)} />
              <span>We agree to the permissions and the declaration above.</span>
            </label>
            {problem}
            {details.terms ? <p className="font-semibold text-primary">Agreed. To change this, call the office.</p> : button}
          </form>
        ))}
      </ul>
    </section>
  );
}

function Answer({ f, value, set }: { f: Field; value: string; set: (v: string) => void }) {
  const hint = f.hint && <p className="mt-1 text-sm text-ink-soft">{f.hint}</p>;
  if (f.type === "pick" || f.type === "ticks") {
    const many = f.type === "ticks";
    const chosen = many ? value.split(", ").filter(Boolean) : [value];
    const press = (v: string) => {
      if (!many) return set(value === v ? "" : v);
      if (chosen.includes(v)) return set(chosen.filter((c) => c !== v).join(", "));
      set((v === f.none ? [v] : [...chosen.filter((c) => c !== f.none), v]).join(", "));
    };
    return (
      <div role="group" aria-labelledby={`l-${f.key}`}>
        <p id={`l-${f.key}`} className={labelCls}>{f.label}</p>
        {hint}
        <div className="mt-2 flex flex-wrap gap-2">
          {f.options!.map(([v, words]) => {
            const on = chosen.includes(v);
            return (
              <button key={v} type="button" aria-pressed={on} onClick={() => press(v)} className={`min-h-11 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${on ? "border-primary bg-primary text-canvas" : "border-line bg-canvas text-ink hover:border-primary"}`}>
                {words}
              </button>
            );
          })}
        </div>
      </div>
    );
  }
  const common = { id: f.key, value, placeholder: f.placeholder, onChange: (e: { target: { value: string } }) => set(e.target.value) };
  return (
    <>
      <label htmlFor={f.key} className={labelCls}>{f.label}</label>
      {f.type === "area" ? <textarea rows={2} {...common} className={`${input} resize-y`} />
        : f.type === "select" ? (
          <select id={f.key} value={value} onChange={common.onChange} className={input}>
            <option value="">Select</option>
            {f.options!.map(([v, words]) => <option key={v} value={v}>{words}</option>)}
          </select>
        ) : <input type={f.type || "text"} inputMode={f.type === "tel" ? "numeric" : undefined} autoComplete="off" {...common} className={input} />}
      {hint}
    </>
  );
}
