"use client";

import { forwardRef } from "react";
import { AlertTriangle, CheckCircle2, HelpCircle } from "lucide-react";

interface SummaryStatsProps {
  confirmedCount: number;
  unclearCount: number;
  missingCount: number;
}

export const SummaryStats = forwardRef<HTMLDivElement, SummaryStatsProps>(
  function SummaryStats({ confirmedCount, unclearCount, missingCount }, ref) {
    const cards = [
      {
        label: "Confirmed",
        count: confirmedCount,
        icon: CheckCircle2,
        iconWrap: "bg-gradient-to-br from-emerald-500 to-teal-600 text-white",
        countClass: "text-emerald-700 dark:text-emerald-300",
        borderClass: "border-emerald-200 bg-emerald-50/60 dark:border-emerald-500/35 dark:bg-emerald-500/10",
      },
      {
        label: "Unclear",
        count: unclearCount,
        icon: AlertTriangle,
        iconWrap: "bg-gradient-to-br from-amber-500 to-orange-500 text-white",
        countClass: "text-amber-700 dark:text-amber-300",
        borderClass: "border-amber-200 bg-amber-50/60 dark:border-amber-500/35 dark:bg-amber-500/10",
      },
      {
        label: "Missing",
        count: missingCount,
        icon: HelpCircle,
        iconWrap: "bg-gradient-to-br from-rose-500 to-pink-600 text-white",
        countClass: "text-rose-700 dark:text-rose-300",
        borderClass: "border-rose-200 bg-rose-50/60 dark:border-rose-500/35 dark:bg-rose-500/10",
      },
    ];

    return (
      <div
        ref={ref}
        tabIndex={-1}
        className="flex flex-wrap items-center gap-3 focus:outline-none"
      >
        <div className="flex flex-wrap items-center gap-2">
          {cards.map(({ label, count, icon: Icon, iconWrap, countClass, borderClass }) => (
            <div
              key={label}
              className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 shadow-xs transition-transform duration-200 hover:-translate-y-0.5 ${borderClass}`}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg shadow-xs ${iconWrap}`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className={`text-base font-bold leading-none tabular-nums ${countClass}`}>
                {count}
              </span>
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                {label}
              </span>
            </div>
          ))}
        </div>

        <p aria-live="polite" className="text-xs font-medium text-slate-600 dark:text-slate-300">
          <span className="sr-only">
            Analysis complete: {confirmedCount} confirmed, {unclearCount}{" "}
            unclear, {missingCount} missing.{" "}
          </span>
          <span className="hidden xl:inline">
            {confirmedCount} {confirmedCount === 1 ? "detail" : "details"}{" "}
            confirmed, {unclearCount} need clarification, {missingCount}{" "}
            {missingCount === 1 ? "decision is" : "decisions are"} missing.
          </span>
        </p>
      </div>
    );
  },
);
