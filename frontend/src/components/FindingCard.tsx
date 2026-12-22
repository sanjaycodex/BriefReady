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
    badge:
      "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-200 dark:border-emerald-500/40",
    ring: "ring-2 ring-emerald-500 border-emerald-300 bg-emerald-50/50 dark:bg-emerald-500/15 dark:border-emerald-400",
    quoteBorder: "border-emerald-400 dark:border-emerald-500/70",
  },
  unclear: {
    label: "Unclear",
    icon: AlertTriangle,
    borderLeft: "border-l-amber-500",
    badge:
      "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-200 dark:border-amber-500/40",
    ring: "ring-2 ring-amber-500 border-amber-300 bg-amber-50/50 dark:bg-amber-500/15 dark:border-amber-400",
    quoteBorder: "border-amber-400 dark:border-amber-500/70",
  },
  missing: {
    label: "Missing",
    icon: HelpCircle,
    borderLeft: "border-l-rose-400",
    badge:
      "bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-500/15 dark:text-rose-200 dark:border-rose-500/40",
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
        className="rounded-xl border border-dashed border-rose-200 bg-rose-50/30 p-3.5 transition-colors dark:border-rose-500/35 dark:bg-rose-500/5"
        aria-label={`Missing: ${finding.topic}. Not stated in the request.`}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badge}`}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{meta.label}</span>
          </span>
          <span className="text-sm font-semibold capitalize text-slate-900 dark:text-slate-100">
            {finding.topic}
          </span>
        </div>
        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
          Not stated in the request
        </p>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onSelect(finding)}
      aria-pressed={isActive}
      aria-label={`${meta.label}: ${finding.topic}, quote "${finding.quote}". Select to highlight.`}
      className={`card-lift group w-full rounded-xl border border-l-4 p-3.5 text-left shadow-xs ${meta.borderLeft} ${
        isActive
          ? meta.ring
          : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-[var(--shadow-card)] dark:border-slate-700/80 dark:bg-[#0c1420] dark:hover:border-slate-600"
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
          <span className="text-sm font-semibold capitalize text-slate-900 dark:text-white">
            {finding.topic}
          </span>
        </div>

        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500 tabular-nums dark:bg-slate-800 dark:text-slate-400">
          chars {finding.start} to {finding.end}
        </span>
      </div>

      <blockquote
        className={`mt-2 border-l-2 pl-3 text-sm font-medium text-slate-900 dark:text-slate-100 ${meta.quoteBorder}`}
      >
        “{finding.quote}”
      </blockquote>

      <p className="mt-1.5 text-xs leading-5 text-slate-600 dark:text-slate-300">
        {finding.reason}
      </p>
    </button>
  );
}
