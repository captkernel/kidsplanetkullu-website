"use client";

import { Printer } from "lucide-react";

/** "Print or save as PDF": the browser's own print dialog, which also offers Save as PDF. */
export function PrintButton({ className = "" }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className={`no-print inline-flex items-center justify-center gap-2 rounded-full border border-primary/40 px-5 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-canvas ${className}`}
    >
      <Printer aria-hidden size={16} strokeWidth={1.75} />
      Print or save as PDF
    </button>
  );
}
