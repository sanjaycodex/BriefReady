"use client";

import { useState } from "react";
import { Check, Copy, RotateCcw } from "lucide-react";
import { QuestionCard } from "@/components/QuestionCard";
import type { Question } from "@/types";

type PanelTab = "brief" | "checklist" | "questions";

interface WorkspaceTabsProps {
  briefText: string;
  checklistText: string;
  questions: Question[];
  generatedBrief: string;
  generatedChecklist: string;
  generatedQuestions: Question[];
  onBriefChange: (value: string) => void;
  onChecklistChange: (value: string) => void;
  onQuestionsChange: (questions: Question[]) => void;
  onCopied: (message: string) => void;
}

function formatQuestionsForCopy(questions: Question[]): string {
  return questions.map((q, index) => `${index + 1}. ${q.prompt}`).join("\n");
}

export function WorkspaceTabs({
  briefText,
  checklistText,
  questions,
  generatedBrief,
  generatedChecklist,
  generatedQuestions,
  onBriefChange,
  onChecklistChange,
  onQuestionsChange,
  onCopied,
}: WorkspaceTabsProps) {
  const [activeTab, setActiveTab] = useState<PanelTab>("brief");
  const [copiedTab, setCopiedTab] = useState<PanelTab | null>(null);

  const isDirty =
    activeTab === "brief"
      ? briefText !== generatedBrief
      : activeTab === "checklist"
        ? checklistText !== generatedChecklist
        : JSON.stringify(questions) !== JSON.stringify(generatedQuestions);

  async function handleCopy() {
    const text =
      activeTab === "brief"
        ? briefText
        : activeTab === "checklist"
          ? checklistText
          : formatQuestionsForCopy(questions);

    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const el = document.createElement("textarea");
      el.value = text;
      el.setAttribute("readonly", "");
      el.style.position = "absolute";
      el.style.left = "-9999px";
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
    }

    setCopiedTab(activeTab);
    onCopied(
      `${
        activeTab === "brief"
          ? "Brief"
          : activeTab === "checklist"
            ? "Checklist"
            : "Questions"
      } copied to clipboard.`,
    );
    window.setTimeout(() => setCopiedTab(null), 1800);
  }

  function handleReset() {
    if (activeTab === "brief") {
      onBriefChange(generatedBrief);
    } else if (activeTab === "checklist") {
      onChecklistChange(generatedChecklist);
    } else {
      onQuestionsChange(generatedQuestions);
    }
  }

  const tabs: Array<{ id: PanelTab; label: string }> = [
    { id: "brief", label: "Brief" },
    { id: "checklist", label: "Checklist" },
    { id: "questions", label: `Questions (${questions.length})` },
  ];

  return (
    <section
      aria-label="Draft workspace"
      className="flex flex-col rounded-2xl border border-slate-200 bg-white shadow-[var(--shadow-card)] transition-colors duration-300 xl:max-h-[calc(100vh-11rem)] dark:border-slate-700/80 dark:bg-[#101924]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-3.5 py-2.5 dark:border-slate-700/80">
        <div
          role="tablist"
          aria-label="Workspace panels"
          className="inline-flex flex-wrap gap-0.5 rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 dark:border-slate-700 dark:bg-[#090f16]/80"
        >
          {tabs.map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                id={`tab-${tab.id}`}
                aria-selected={selected}
                aria-controls={`panel-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[32px] rounded-md px-2.5 py-1 text-xs font-semibold transition-all ${
                  selected
                    ? "bg-white text-slate-900 shadow-xs dark:bg-teal-600 dark:text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          {isDirty && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 shadow-xs transition-colors hover:border-teal-300 hover:bg-teal-50/70 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-teal-500/60 dark:hover:bg-slate-700"
          >
            {copiedTab === activeTab ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="overflow-y-auto p-3.5 sm:p-4">
        {activeTab === "brief" && (
          <div role="tabpanel" id="panel-brief" aria-labelledby="tab-brief">
            <label
              htmlFor="editable-brief"
              className="mb-2.5 block text-xs text-slate-600 dark:text-slate-300"
            >
              Built strictly from{" "}
              <span className="font-semibold text-slate-900 dark:text-white">Confirmed</span>{" "}
              findings. Unresolved fields stay “To be confirmed”. Editable before
              copying or exporting.
            </label>
            <textarea
              id="editable-brief"
              aria-label="Editable draft brief"
              value={briefText}
              onChange={(e) => onBriefChange(e.target.value)}
              rows={12}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-[14px] leading-7 text-slate-900 transition-colors focus:border-teal-500 focus:bg-white dark:border-slate-700 dark:bg-[#090f16]/75 dark:text-slate-100 dark:focus:border-teal-400 dark:focus:bg-[#090f16]"
            />
          </div>
        )}

        {activeTab === "checklist" && (
          <div
            role="tabpanel"
            id="panel-checklist"
            aria-labelledby="tab-checklist"
          >
            <label
              htmlFor="editable-checklist"
              className="mb-2.5 block text-xs text-slate-600 dark:text-slate-300"
            >
              Deliverables checklist using Confirmed findings only. Editable
              before copying or exporting.
            </label>
            <textarea
              id="editable-checklist"
              aria-label="Editable deliverables checklist"
              value={checklistText}
              onChange={(e) => onChecklistChange(e.target.value)}
              rows={12}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-[14px] leading-7 text-slate-900 transition-colors focus:border-teal-500 focus:bg-white dark:border-slate-700 dark:bg-[#090f16]/75 dark:text-slate-100 dark:focus:border-teal-400 dark:focus:bg-[#090f16]"
            />
          </div>
        )}

        {activeTab === "questions" && (
          <div
            role="tabpanel"
            id="panel-questions"
            aria-labelledby="tab-questions"
            className="space-y-3"
          >
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Ranked so the biggest scoping blockers come first. Edit any
              question before copying to send to your client.
            </p>
            {questions.length === 0 ? (
              <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-200">
                No clarification questions — every topic is Confirmed.
              </p>
            ) : (
              <ol className="space-y-2.5">
                {questions.map((question, idx) => (
                  <QuestionCard
                    key={question.id}
                    question={question}
                    index={idx}
                    total={questions.length}
                    onChange={(prompt) => {
                      onQuestionsChange(
                        questions.map((q, i) =>
                          i === idx ? { ...q, prompt } : q,
                        ),
                      );
                    }}
                  />
                ))}
              </ol>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
