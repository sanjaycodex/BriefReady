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
  },
  {
    label: "Startup logo",
    text: "Need a logo for my startup, something clean, by next week.",
    icon: Palette,
  },
  {
    label: "Zomato-like app",
    text: "Make me an app like Zomato but simpler. Budget is low.",
    icon: Smartphone,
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
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[var(--shadow-elevated)] sm:p-6">
      <form onSubmit={handleFormSubmit} className="space-y-4">
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <label
              htmlFor="client-request"
              className="text-sm font-semibold text-slate-900"
            >
              Paste client request
            </label>
            <span
              className={`rounded-md px-2 py-0.5 text-xs font-medium tabular-nums ${
                overLimit
                  ? "bg-rose-50 text-rose-700"
                  : "bg-slate-100 text-slate-600"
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
            rows={5}
            aria-describedby={validationError ? "input-error" : "input-hint"}
            aria-invalid={validationError ? "true" : undefined}
            className={`w-full resize-y rounded-xl border bg-slate-50/60 p-3.5 text-sm leading-6 text-slate-900 placeholder:text-slate-400 transition-colors focus:bg-white sm:text-[15px] sm:leading-7 ${
              validationError
                ? "border-rose-400 focus:border-rose-500"
                : "border-slate-200 focus:border-indigo-500"
            }`}
          />

          <div
            id="input-hint"
            className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500"
          >
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
              Your text is stored only when you click Save. You can delete a saved brief at any time.
            </span>
            <span className="hidden text-slate-400 sm:inline">
              Press Ctrl+Enter (Cmd+Enter) to analyse
            </span>
          </div>
        </div>

        {validationError && (
          <div
            id="input-error"
            role="alert"
            aria-live="polite"
            className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-800"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
              aria-hidden="true"
            />
            <span>{validationError}</span>
          </div>
        )}

        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              disabled={isAnalyzing}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-all hover:bg-indigo-700 active:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-65"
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
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-medium text-slate-500">
              Try an example:
            </span>
            {EXAMPLES.map(({ label, text, icon: Icon }) => (
              <button
                key={label}
                type="button"
                disabled={isAnalyzing}
                onClick={() => onSelectExample(text)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-55 sm:min-h-[34px]"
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
