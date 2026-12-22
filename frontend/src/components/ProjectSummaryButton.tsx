"use client";

import { FileDown } from "lucide-react";
import { downloadProjectSummaryPdf } from "@/lib/export/projectSummaryPdf";

export function ProjectSummaryButton() {
  return (
    <button
      type="button"
      onClick={() => downloadProjectSummaryPdf()}
      className="btn-gradient inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-white ring-2 ring-teal-400/50 ring-offset-2 ring-offset-white transition-all dark:ring-teal-400/40 dark:ring-offset-[#090f16]"
    >
      <FileDown className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>Project Summary PDF</span>
    </button>
  );
}
