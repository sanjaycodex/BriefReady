"use client";

import type { Question } from "@/types";

interface QuestionCardProps {
  question: Question;
  index: number;
  total: number;
  onChange: (prompt: string) => void;
}

function getPriorityBadge(index: number, total: number): {
  label: "High" | "Medium" | "Low";
  className: string;
} {
  const highCutoff = Math.max(2, Math.ceil(total / 3));
  const mediumCutoff = Math.max(highCutoff + 1, Math.ceil((total * 2) / 3));

  if (index < highCutoff) {
    return {
      label: "High",
      className:
        "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-200 dark:border-rose-500/40",
    };
  }
  if (index < mediumCutoff) {
    return {
      label: "Medium",
      className:
        "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-200 dark:border-amber-500/40",
    };
  }
  return {
    label: "Low",
    className:
      "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
  };
}

export function QuestionCard({
  question,
  index,
  total,
  onChange,
}: QuestionCardProps) {
  const priority = getPriorityBadge(index, total);

  return (
    <li className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 transition-colors dark:border-slate-700/80 dark:bg-[#090f16]/75">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-teal-500 to-sky-600 text-xs font-bold text-white shadow-xs tabular-nums">
            {index + 1}
          </span>
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-200">
            {question.topic}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span
            className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${priority.className}`}
          >
            {priority.label} priority
          </span>
          <span
            className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold capitalize ${
              question.status === "unclear"
                ? "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-200"
                : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-200"
            }`}
          >
            {question.status}
          </span>
        </div>
      </div>

      <input
        type="text"
        aria-label={`Question ${index + 1} for ${question.topic}`}
        value={question.prompt}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm leading-6 text-slate-900 transition-colors focus:border-teal-500 dark:border-slate-700 dark:bg-[#101924] dark:text-slate-100 dark:focus:border-teal-400"
      />

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
          Suggested options (not added to the brief):
        </span>
        {question.options.map((option) => (
          <span
            key={option}
            className="rounded-full border border-teal-100 bg-white px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300"
          >
            {option}
          </span>
        ))}
      </div>
    </li>
  );
}
