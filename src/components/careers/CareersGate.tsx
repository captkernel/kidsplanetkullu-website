"use client";

import { useEffect, useState, type ReactNode } from "react";

import { ADMISSIONS_API } from "@/lib/admissions";

// Shows its children only once the kp-admissions Worker says it takes job applications
// (/health -> features.careers). Until then, or if the check fails, nothing is shown and the
// email / WhatsApp card on the careers page is the way to apply. This keeps the site safe to
// publish before the Worker is deployed. One small request, made only on the careers page,
// shared by every gate on the page.

let probe: Promise<boolean> | null = null;

function careersLive(): Promise<boolean> {
  if (!ADMISSIONS_API) return Promise.resolve(false);
  probe ??= fetch(`${ADMISSIONS_API}/health`, { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .then((j: { features?: { careers?: boolean } } | null) => j?.features?.careers === true)
    .catch(() => false);
  return probe;
}

export function CareersGate({ children }: { children: ReactNode }) {
  const [live, setLive] = useState(false);
  useEffect(() => {
    let on = true;
    void careersLive().then((ok) => {
      if (on) setLive(ok);
    });
    return () => {
      on = false;
    };
  }, []);
  return live ? <>{children}</> : null;
}
