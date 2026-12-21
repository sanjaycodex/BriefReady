"use client";

import { MousePointerClick, X } from "lucide-react";
import type { Finding } from "@/types";

interface OriginalTextPanelProps {
  originalText: string;
  activeFinding: Finding | null;
  onClearHighlight: () => void;
}

/**
 * Sticky panel displaying the ORIGINAL pasted text strictly as plain React text nodes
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
        ? "bg-emerald-200/90 text-emerald-950 border-b-2 border-emerald-700 underline decoration-emerald-800 decoration-2 underline-offset-4"
        : "bg-amber-200/90 text-amber-950 border-b-2 border-amber-700 underline decoration-amber-800 decoration-dashed decoration-2 underline-offset-4";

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
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[var(--shadow-card)] lg:sticky lg:top-24"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-slate-900">
          Original request
        </h2>
        {canHighlight ? (
          <button
            type="button"
            onClick={onClearHighlight}
            className="inline-flex min-h-[32px] items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-indigo-600 transition-colors hover:bg-indigo-50 hover:text-indigo-700"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear highlight</span>
          </button>
        ) : (
          <span className="inline-flex items-center gap-1 text-xs text-slate-500">
            <MousePointerClick className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Select a finding to highlight</span>
          </span>
        )}
      </div>

      <div
        aria-live="polite"
        className="whitespace-pre-wrap break-words rounded-xl border border-slate-200/90 bg-slate-50/80 p-4 text-[15px] leading-8 text-slate-800"
      >
        {content}
      </div>

      {canHighlight && activeFinding && (
        <p className="mt-3 text-xs text-slate-600">
          Highlighting{" "}
          <span className="font-semibold capitalize text-slate-900">
            {activeFinding.label}
          </span>{" "}
          evidence for{" "}
          <span className="font-semibold capitalize text-slate-900">
            {activeFinding.topic}
          </span>{" "}
          <span className="text-slate-500">
            (chars {activeFinding.start} to {activeFinding.end})
          </span>
          .
        </p>
      )}
    </section>
  );
}
