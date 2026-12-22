"use client";

import { MousePointerClick, X } from "lucide-react";
import type { Finding } from "@/types";

interface OriginalTextPanelProps {
  originalText: string;
  activeFinding: Finding | null;
  onClearHighlight: () => void;
}

/**
 * Displays the ORIGINAL pasted text strictly as plain React text nodes
 * (never dangerouslySetInnerHTML). Highlights include background, underline, and a
 * single pulse animation on selection.
 */
export function OriginalTextPanel({
  originalText,
  activeFinding,
  onClearHighlight,
}: OriginalTextPanelProps) {
  const canHighlight =
    activeFinding !== null &&
    activeFinding.label !== "missing" &&
    activeFinding.start !== null &&
    activeFinding.end !== null &&
    activeFinding.end > activeFinding.start &&
    activeFinding.start >= 0 &&
    activeFinding.end <= originalText.length;

  let content: React.ReactNode = originalText;

  if (canHighlight && activeFinding) {
    const start = activeFinding.start!;
    const end = activeFinding.end!;
    const before = originalText.slice(0, start);
    const highlighted = originalText.slice(start, end);
    const after = originalText.slice(end);

    const highlightClasses =
      activeFinding.label === "confirmed"
        ? "bg-emerald-200/95 text-emerald-950 border-b-2 border-emerald-700 underline decoration-emerald-800 decoration-2 underline-offset-4 dark:bg-emerald-400/35 dark:text-emerald-100 dark:border-emerald-300 dark:decoration-emerald-300"
        : "bg-amber-200/95 text-amber-950 border-b-2 border-amber-700 underline decoration-amber-800 decoration-dashed decoration-2 underline-offset-4 dark:bg-amber-400/35 dark:text-amber-100 dark:border-amber-300 dark:decoration-amber-300";

    content = (
      <>
        {before}
        <mark
          key={activeFinding.id}
          data-testid="active-highlight"
          className={`animate-highlight-pulse rounded px-1 py-0.5 font-semibold ${highlightClasses}`}
        >
          {highlighted}
        </mark>
        {after}
      </>
    );
  }

  return (
    <section
      aria-label="Original request with highlights"
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[var(--shadow-card)] transition-colors duration-300 xl:max-h-[calc(100vh-11rem)] xl:overflow-y-auto dark:border-slate-700/80 dark:bg-[#101924]"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
          Original request
        </h2>
        {canHighlight ? (
          <button
            type="button"
            onClick={onClearHighlight}
            className="inline-flex min-h-[30px] items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-teal-700 transition-colors hover:bg-teal-50 hover:text-teal-800 dark:text-teal-300 dark:hover:bg-teal-500/20"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear highlight</span>
          </button>
        ) : (
          <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
            <MousePointerClick className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" aria-hidden="true" />
            <span className="hidden sm:inline">Select a finding to highlight</span>
          </span>
        )}
      </div>

      <div
        aria-live="polite"
        className="whitespace-pre-wrap break-words rounded-xl border border-slate-200/90 bg-slate-50/80 p-4 text-[15px] leading-8 text-slate-800 dark:border-slate-700/70 dark:bg-[#090f16]/75 dark:text-slate-100"
      >
        {content}
      </div>

      {canHighlight && activeFinding && (
        <p className="mt-3 text-xs text-slate-600 dark:text-slate-300">
          Highlighting{" "}
          <span className="font-semibold capitalize text-slate-900 dark:text-white">
            {activeFinding.label}
          </span>{" "}
          evidence for{" "}
          <span className="font-semibold capitalize text-slate-900 dark:text-white">
            {activeFinding.topic}
          </span>{" "}
          <span className="text-slate-500 dark:text-slate-400">
            (chars {activeFinding.start} to {activeFinding.end})
          </span>
          .
        </p>
      )}
    </section>
  );
}
