"use client";

import { AlertTriangle, CheckCircle2, HelpCircle } from "lucide-react";
import type { Finding } from "@/types";

interface FindingCardProps {
  finding: Finding;
  isActive: boolean;
  onSelect: (finding: Finding) => void;
}

const META = {
  confirmed: {
    label: "Confirmed",
    icon: CheckCircle2,
    borderLeft: "border-l-emerald-500",
    badge: "bg-emerald-50 text-emerald-800 border-emerald-200",
    ring: "ring-2 ring-emerald-500 border-emerald-300 bg-emerald-50/35",
    quoteBorder: "border-emerald-300",
  },
  unclear: {
    label: "Unclear",
    icon: AlertTriangle,
    borderLeft: "border-l-amber-500",
    badge: "bg-amber-50 text-amber-800 border-amber-200",
    ring: "ring-2 ring-amber-500 border-amber-300 bg-amber-50/35",
    quoteBorder: "border-amber-300",
  },
  missing: {
    label: "Missing",
    icon: HelpCircle,
    borderLeft: "border-l-rose-400",
    badge: "bg-rose-50 text-rose-800 border-rose-200",
    ring: "",
    quoteBorder: "",
  },
} as const;

export function FindingCard({ finding, isActive, onSelect }: FindingCardProps) {
  const meta = META[finding.label];
  const Icon = meta.icon;

  if (finding.label === "missing") {
    return (
      <div
        className="rounded-xl border border-dashed border-rose-200 bg-white/80 p-4"
        aria-label={`Missing: ${finding.topic}. Not stated in the request.`}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badge}`}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{meta.label}</span>
          </span>
          <span className="text-sm font-semibold capitalize text-slate-900">
            {finding.topic}
          </span>
        </div>
        <p className="mt-2 text-xs text-slate-500">Not stated in the request</p>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onSelect(finding)}
      aria-pressed={isActive}
      aria-label={`${meta.label}: ${finding.topic}, quote "${finding.quote}". Select to highlight.`}
      className={`group w-full rounded-xl border border-l-4 p-4 text-left shadow-xs transition-all duration-150 ${meta.borderLeft} ${
        isActive
          ? meta.ring
          : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-[var(--shadow-card)]"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badge}`}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{meta.label}</span>
          </span>
          <span className="text-sm font-semibold capitalize text-slate-900">
            {finding.topic}
          </span>
        </div>

        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500 tabular-nums">
          chars {finding.start} to {finding.end}
        </span>
      </div>

      <blockquote
        className={`mt-2.5 border-l-2 pl-3 text-sm font-medium text-slate-900 ${meta.quoteBorder}`}
      >
        “{finding.quote}”
      </blockquote>

      <p className="mt-2 text-xs leading-5 text-slate-600">{finding.reason}</p>
    </button>
  );
}
