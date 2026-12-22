"use client";

import {
  AlertCircle,
  Globe,
  Loader2,
  Lock,
  Palette,
  RotateCcw,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { MAX_REQUEST_LENGTH } from "@/types";

export const EXAMPLES = [
  {
    label: "Vague website",
    text: "Build a modern website quickly.",
    icon: Globe,
    chipClass:
      "border-teal-200 bg-teal-50/70 text-teal-800 hover:bg-teal-100 dark:border-teal-500/40 dark:bg-teal-500/15 dark:text-teal-200 dark:hover:bg-teal-500/25",
  },
  {
    label: "Startup logo",
    text: "Need a logo for my startup, something clean, by next week.",
    icon: Palette,
    chipClass:
      "border-orange-200 bg-orange-50/70 text-orange-800 hover:bg-orange-100 dark:border-orange-500/40 dark:bg-orange-500/15 dark:text-orange-200 dark:hover:bg-orange-500/25",
  },
  {
    label: "Zomato-like app",
    text: "Make me an app like Zomato but simpler. Budget is low.",
    icon: Smartphone,
    chipClass:
      "border-sky-200 bg-sky-50/70 text-sky-800 hover:bg-sky-100 dark:border-sky-500/40 dark:bg-sky-500/15 dark:text-sky-200 dark:hover:bg-sky-500/25",
  },
] as const;

interface InputCardProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onSelectExample: (text: string) => void;
  onClear: () => void;
  isAnalyzing: boolean;
  validationError: string | null;
}

export function InputCard({
  value,
  onChange,
  onSubmit,
  onSelectExample,
  onClear,
  isAnalyzing,
  validationError,
}: InputCardProps) {
  const overLimit = value.length > MAX_REQUEST_LENGTH;

  function handleFormSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      if (!isAnalyzing) onSubmit();
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-[var(--shadow-elevated)] backdrop-blur-sm transition-colors duration-300 sm:p-5 dark:border-slate-700/80 dark:bg-[#101924]/92">
      <form onSubmit={handleFormSubmit} className="space-y-3.5">
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <label
              htmlFor="client-request"
              className="text-sm font-semibold text-slate-900 dark:text-white"
            >
              Paste client request
            </label>
            <span
              className={`rounded-md px-2 py-0.5 text-xs font-medium tabular-nums ${
                overLimit
                  ? "bg-rose-50 text-rose-700 dark:bg-rose-500/20 dark:text-rose-200"
                  : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              {value.length} / {MAX_REQUEST_LENGTH}
            </span>
          </div>

          <textarea
            id="client-request"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Paste the client's message here, for example: Build a modern website quickly."
            rows={3}
            aria-describedby={validationError ? "input-error" : "input-hint"}
            aria-invalid={validationError ? "true" : undefined}
            className={`w-full resize-y rounded-xl border bg-slate-50/70 p-3 text-sm leading-6 text-slate-900 placeholder:text-slate-400 transition-all focus:bg-white dark:bg-[#090f16]/75 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-[#090f16] ${
              validationError
                ? "border-rose-400 focus:border-rose-500"
                : "border-slate-200 focus:border-teal-500 dark:border-slate-700 dark:focus:border-teal-400"
            }`}
          />

          <div
            id="input-hint"
            className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400"
          >
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 shrink-0 text-teal-600 dark:text-teal-400" aria-hidden="true" />
              Your text is stored only when you click Save. You can delete a saved brief at any time.
            </span>
            <span className="hidden text-slate-400 dark:text-slate-500 sm:inline">
              Press Ctrl+Enter (Cmd+Enter) to analyse
            </span>
          </div>
        </div>

        {validationError && (
          <div
            id="input-error"
            role="alert"
            aria-live="polite"
            className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-200"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400"
              aria-hidden="true"
            />
            <span>{validationError}</span>
          </div>
        )}

        <div className="flex flex-col gap-3 pt-0.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              disabled={isAnalyzing}
              className="btn-gradient inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl px-5 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-65"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Analysing...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Analyse request</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={isAnalyzing || value.length === 0}
              onClick={onClear}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              Try an example:
            </span>
            {EXAMPLES.map(({ label, text, icon: Icon, chipClass }) => (
              <button
                key={label}
                type="button"
                disabled={isAnalyzing}
                onClick={() => onSelectExample(text)}
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-55 ${chipClass}`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
      </form>
    </div>
  );
}
