"use client";

import { useEffect, useState, type RefObject } from "react";
import { Download, FileCode2 } from "lucide-react";
import { FindingsPanel } from "@/components/FindingsPanel";
import { OriginalTextPanel } from "@/components/OriginalTextPanel";
import { SummaryStats } from "@/components/SummaryStats";
import { WorkspaceTabs } from "@/components/WorkspaceTabs";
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

  function buildMarkdown(): string {
    return exportToMarkdown({
      title,
      originalText,
      findings,
      briefText,
      checklistText,
      questions,
    });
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

  const confirmedCount = findings.filter((f) => f.label === "confirmed").length;
  const unclearCount = findings.filter((f) => f.label === "unclear").length;
  const missingCount = findings.filter((f) => f.label === "missing").length;

  return (
    <div className="animate-fade-in space-y-6">
      <SummaryStats
        ref={summaryRef}
        confirmedCount={confirmedCount}
        unclearCount={unclearCount}
        missingCount={missingCount}
      />

      {/* Sticky action toolbar */}
      <div className="sticky top-16 z-30 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200/90 bg-white/95 px-4 py-3 shadow-[var(--shadow-card)] backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleCopyMarkdown()}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
          >
            <FileCode2 className="h-4 w-4 text-slate-500" aria-hidden="true" />
            <span>Copy Markdown</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadMarkdown}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
          >
            <Download className="h-4 w-4 text-slate-500" aria-hidden="true" />
            <span>Download .md</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">{toolbarActions}</div>
      </div>

      {/* Two-column evidence & findings layout */}
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <OriginalTextPanel
          originalText={originalText}
          activeFinding={activeFinding}
          onClearHighlight={() => setActiveFindingId(null)}
        />
        <FindingsPanel
          findings={findings}
          activeFindingId={activeFindingId}
          onToggleFinding={handleToggleFinding}
        />
      </div>

      {/* Tabbed editable workspace */}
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
  );
}
