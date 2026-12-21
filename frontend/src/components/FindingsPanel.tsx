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

  // Order Confirmed -> Unclear -> Missing when viewing All
  const order: Record<FindingLabel, number> = {
    confirmed: 0,
    unclear: 1,
    missing: 2,
  };

  const visibleFindings = (
    filter === "all"
      ? [...findings].sort((a, b) => order[a.label] - order[b.label])
      : findings.filter((f) => f.label === filter)
  );

  return (
    <section aria-label="Extracted findings" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-slate-900">Findings</h2>

        <div
          role="tablist"
          aria-label="Filter findings"
          className="inline-flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1"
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
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                  selected
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none tabular-nums ${
                    selected
                      ? "bg-indigo-50 text-indigo-700"
                      : "bg-slate-200/80 text-slate-600"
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
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          No {filter} findings for this request.
        </div>
      ) : (
        <div className="space-y-2.5">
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
