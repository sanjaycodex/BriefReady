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
        note: "Backed by explicit details",
        icon: CheckCircle2,
        iconWrap: "bg-emerald-50 text-emerald-600",
        countClass: "text-emerald-700",
        borderClass: "border-emerald-200/80",
      },
      {
        label: "Unclear",
        count: unclearCount,
        note: "Needs clarification",
        icon: AlertTriangle,
        iconWrap: "bg-amber-50 text-amber-600",
        countClass: "text-amber-700",
        borderClass: "border-amber-200/80",
      },
      {
        label: "Missing",
        count: missingCount,
        note: "Not stated in request",
        icon: HelpCircle,
        iconWrap: "bg-rose-50 text-rose-600",
        countClass: "text-rose-700",
        borderClass: "border-rose-200/80",
      },
    ];

    return (
      <div
        ref={ref}
        tabIndex={-1}
        className="space-y-3 rounded-2xl focus:outline-none"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p aria-live="polite" className="text-sm font-medium text-slate-700">
            <span className="sr-only">
              Analysis complete: {confirmedCount} confirmed, {unclearCount}{" "}
              unclear, {missingCount} missing.{" "}
            </span>
            <span className="font-semibold text-slate-900">
              {confirmedCount} {confirmedCount === 1 ? "detail" : "details"}{" "}
              confirmed
            </span>
            ,{" "}
            <span className="font-semibold text-slate-900">
              {unclearCount} need clarification
            </span>
            ,{" "}
            <span className="font-semibold text-slate-900">
              {missingCount} {missingCount === 1 ? "decision is" : "decisions are"}{" "}
              missing
            </span>
            .
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {cards.map(
            ({ label, count, note, icon: Icon, iconWrap, countClass, borderClass }) => (
              <div
                key={label}
                className={`flex items-center gap-3.5 rounded-2xl border bg-white p-4 shadow-[var(--shadow-card)] ${borderClass}`}
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconWrap}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span
                      className={`text-2xl font-bold leading-none tabular-nums ${countClass}`}
                    >
                      {count}
                    </span>
                    <span className="text-sm font-semibold text-slate-900">
                      {label}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs text-slate-500">{note}</p>
                </div>
              </div>
            ),
          )}
        </div>
      </div>
    );
  },
);
