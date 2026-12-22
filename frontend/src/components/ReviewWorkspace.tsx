"use client";

import { useEffect, useState, type RefObject } from "react";
import { Download, FileCode2, FileText, FileType } from "lucide-react";
import { FindingsPanel } from "@/components/FindingsPanel";
import { OriginalTextPanel } from "@/components/OriginalTextPanel";
import { SummaryStats } from "@/components/SummaryStats";
import { WorkspaceTabs } from "@/components/WorkspaceTabs";
import {
  downloadDocxFile,
  downloadPdfFile,
} from "@/lib/export/documents";
import {
  downloadMarkdownFile,
  exportToMarkdown,
} from "@/lib/export/markdown";
import type { Finding, Question } from "@/types";

interface ReviewWorkspaceProps {
  title?: string | null;
  originalText: string;
  findings: Finding[];
  briefText: string;
  checklistText: string;
  questions: Question[];
  generatedBrief: string;
  generatedChecklist: string;
  generatedQuestions: Question[];
  onBriefChange: (value: string) => void;
  onChecklistChange: (value: string) => void;
  onQuestionsChange: (questions: Question[]) => void;
  onNotify: (variant: "success" | "error" | "info", message: string) => void;
  summaryRef?: RefObject<HTMLDivElement | null>;
  toolbarActions?: React.ReactNode;
}

export function ReviewWorkspace({
  title,
  originalText,
  findings,
  briefText,
  checklistText,
  questions,
  generatedBrief,
  generatedChecklist,
  generatedQuestions,
  onBriefChange,
  onChecklistChange,
  onQuestionsChange,
  onNotify,
  summaryRef,
  toolbarActions,
}: ReviewWorkspaceProps) {
  const [activeFindingId, setActiveFindingId] = useState<string | null>(null);

  useEffect(() => {
    setActiveFindingId(null);
  }, [originalText]);

  const activeFinding =
    findings.find((f) => f.id === activeFindingId) ?? null;

  function handleToggleFinding(finding: Finding) {
    if (finding.label === "missing") {
      setActiveFindingId(null);
      return;
    }
    setActiveFindingId((prev) => (prev === finding.id ? null : finding.id));
  }

  function getExportInput() {
    return {
      title,
      originalText,
      findings,
      briefText,
      checklistText,
      questions,
    };
  }

  function buildMarkdown(): string {
    return exportToMarkdown(getExportInput());
  }

  async function handleCopyMarkdown() {
    const markdown = buildMarkdown();
    try {
      await navigator.clipboard.writeText(markdown);
    } catch {
      const el = document.createElement("textarea");
      el.value = markdown;
      el.setAttribute("readonly", "");
      el.style.position = "absolute";
      el.style.left = "-9999px";
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
    }
    onNotify("success", "Markdown copied to clipboard.");
  }

  function handleDownloadMarkdown() {
    downloadMarkdownFile(buildMarkdown(), "briefready-brief.md");
    onNotify("success", "Downloaded briefready-brief.md.");
  }

  async function handleDownloadDocx() {
    try {
      await downloadDocxFile(getExportInput(), "briefready-brief.docx");
      onNotify("success", "Downloaded briefready-brief.docx.");
    } catch {
      onNotify("error", "Could not generate DOCX file. Please try again.");
    }
  }

  function handleDownloadPdf() {
    try {
      downloadPdfFile(getExportInput(), "briefready-brief.pdf");
      onNotify("success", "Downloaded briefready-brief.pdf.");
    } catch {
      onNotify("error", "Could not generate PDF file. Please try again.");
    }
  }

  const confirmedCount = findings.filter((f) => f.label === "confirmed").length;
  const unclearCount = findings.filter((f) => f.label === "unclear").length;
  const missingCount = findings.filter((f) => f.label === "missing").length;

  return (
    <div className="animate-fade-in space-y-4">
      {/* Combined sticky summary + action toolbar */}
      <div className="sticky top-14 z-30 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white/90 px-4 py-2.5 shadow-[var(--shadow-card)] backdrop-blur-lg transition-colors duration-300 dark:border-slate-700/80 dark:bg-[#101924]/90">
        <SummaryStats
          ref={summaryRef}
          confirmedCount={confirmedCount}
          unclearCount={unclearCount}
          missingCount={missingCount}
        />

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleCopyMarkdown()}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-all hover:-translate-y-0.5 hover:border-teal-300 hover:bg-teal-50/70 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-teal-500/60 dark:hover:bg-slate-700"
          >
            <FileCode2 className="h-4 w-4 text-teal-600 dark:text-teal-400" aria-hidden="true" />
            <span>Copy Markdown</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadMarkdown}
            aria-label="Download .md"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-all hover:-translate-y-0.5 hover:border-sky-300 hover:bg-sky-50/70 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-sky-500/60 dark:hover:bg-slate-700"
          >
            <Download className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
            <span>.md</span>
          </button>
          <button
            type="button"
            onClick={() => void handleDownloadDocx()}
            aria-label="Download .docx"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50/70 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-blue-500/60 dark:hover:bg-slate-700"
          >
            <FileType className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <span>.docx</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            aria-label="Download .pdf"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-all hover:-translate-y-0.5 hover:border-orange-300 hover:bg-orange-50/70 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-orange-500/60 dark:hover:bg-slate-700"
          >
            <FileText className="h-4 w-4 text-orange-600 dark:text-orange-400" aria-hidden="true" />
            <span>.pdf</span>
          </button>
          {toolbarActions}
        </div>
      </div>

      {/* 3-column desktop dashboard layout so everything is visible without endless scrolling */}
      <div className="grid items-start gap-4 lg:grid-cols-2 xl:grid-cols-12">
        <div className="xl:col-span-4">
          <OriginalTextPanel
            originalText={originalText}
            activeFinding={activeFinding}
            onClearHighlight={() => setActiveFindingId(null)}
          />
        </div>

        <div className="xl:col-span-4">
          <FindingsPanel
            findings={findings}
            activeFindingId={activeFindingId}
            onToggleFinding={handleToggleFinding}
          />
        </div>

        <div className="lg:col-span-2 xl:col-span-4">
          <WorkspaceTabs
            briefText={briefText}
            checklistText={checklistText}
            questions={questions}
            generatedBrief={generatedBrief}
            generatedChecklist={generatedChecklist}
            generatedQuestions={generatedQuestions}
            onBriefChange={onBriefChange}
            onChecklistChange={onChecklistChange}
            onQuestionsChange={onQuestionsChange}
            onCopied={(msg) => onNotify("success", msg)}
          />
        </div>
      </div>
    </div>
  );
}
