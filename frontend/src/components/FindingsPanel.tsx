"use client";

import { useState } from "react";
import { FindingCard } from "@/components/FindingCard";
import type { Finding, FindingLabel } from "@/types";

type FilterTab = "all" | FindingLabel;

interface FindingsPanelProps {
  findings: Finding[];
  activeFindingId: string | null;
  onToggleFinding: (finding: Finding) => void;
}

export function FindingsPanel({
  findings,
  activeFindingId,
  onToggleFinding,
}: FindingsPanelProps) {
  const [filter, setFilter] = useState<FilterTab>("all");

  const counts = {
    all: findings.length,
    confirmed: findings.filter((f) => f.label === "confirmed").length,
    unclear: findings.filter((f) => f.label === "unclear").length,
    missing: findings.filter((f) => f.label === "missing").length,
  };

  const tabs: Array<{ id: FilterTab; label: string; count: number }> = [
    { id: "all", label: "All", count: counts.all },
    { id: "confirmed", label: "Confirmed", count: counts.confirmed },
    { id: "unclear", label: "Unclear", count: counts.unclear },
    { id: "missing", label: "Missing", count: counts.missing },
  ];

  const order: Record<FindingLabel, number> = {
    confirmed: 0,
    unclear: 1,
    missing: 2,
  };

  const visibleFindings =
    filter === "all"
      ? [...findings].sort((a, b) => order[a.label] - order[b.label])
      : findings.filter((f) => f.label === filter);

  return (
    <section
      aria-label="Extracted findings"
      className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-[var(--shadow-card)] transition-colors duration-300 xl:max-h-[calc(100vh-11rem)] dark:border-slate-700/80 dark:bg-[#101924]"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
          Findings
        </h2>

        <div
          role="tablist"
          aria-label="Filter findings"
          className="inline-flex flex-wrap gap-0.5 rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 dark:border-slate-700 dark:bg-[#090f16]/80"
        >
          {tabs.map((tab) => {
            const selected = filter === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => setFilter(tab.id)}
                className={`inline-flex min-h-[30px] items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold transition-all ${
                  selected
                    ? "bg-white text-slate-900 shadow-xs dark:bg-teal-600 dark:text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none tabular-nums ${
                    selected
                      ? "bg-teal-50 text-teal-700 dark:bg-white/20 dark:text-white"
                      : "bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {visibleFindings.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/50 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-[#090f16]/40 dark:text-slate-400">
          No {filter} findings for this request.
        </div>
      ) : (
        <div className="space-y-2 overflow-y-auto pr-1">
          {visibleFindings.map((finding) => (
            <FindingCard
              key={finding.id}
              finding={finding}
              isActive={finding.id === activeFindingId}
              onSelect={onToggleFinding}
            />
          ))}
        </div>
      )}
    </section>
  );
}
