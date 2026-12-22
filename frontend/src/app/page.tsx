"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Bookmark,
  Check,
  Copy,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { AnalysisSkeleton } from "@/components/AnalysisSkeleton";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { HowItWorks } from "@/components/HowItWorks";
import { InputCard } from "@/components/InputCard";
import { Navbar } from "@/components/Navbar";
import { ReviewWorkspace } from "@/components/ReviewWorkspace";
import { Toast, type ToastMessage, type ToastVariant } from "@/components/Toast";
import {
  ApiError,
  analyzeRequest,
  saveBrief,
  warmUpBackend,
} from "@/lib/api";
import {
  MAX_REQUEST_LENGTH,
  MIN_REQUEST_LENGTH,
  type AnalysisResult,
  type Question,
} from "@/types";

export default function HomePage() {
  const [inputText, setInputText] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isWakingUp, setIsWakingUp] = useState(false);
  const [lastSubmittedText, setLastSubmittedText] = useState<string | null>(
    null,
  );

  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [briefText, setBriefText] = useState("");
  const [checklistText, setChecklistText] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);

  const [isSaving, setIsSaving] = useState(false);
  const [saveDisabledReason, setSaveDisabledReason] = useState<string | null>(
    null,
  );
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedUrl, setSavedUrl] = useState<string | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const summaryRef = useRef<HTMLDivElement | null>(null);
  const resultsAnchorRef = useRef<HTMLDivElement | null>(null);

  const notify = useCallback((variant: ToastVariant, text: string) => {
    setToast({ id: Date.now(), variant, text });
  }, []);

  // Silent warm-up for Render free-tier cold starts
  useEffect(() => {
    warmUpBackend();
  }, []);

  useEffect(() => {
    if (!linkCopied) return;
    const timer = window.setTimeout(() => setLinkCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [linkCopied]);

  function validateClientSide(text: string): string | null {
    if (text.trim().length === 0) {
      return "Please paste a client request before analysing.";
    }
    if (text.length < MIN_REQUEST_LENGTH) {
      return `Please enter at least ${MIN_REQUEST_LENGTH} characters so there is enough context to analyse.`;
    }
    if (text.length > MAX_REQUEST_LENGTH) {
      return `Request is too long. Please keep it under ${MAX_REQUEST_LENGTH} characters.`;
    }
    return null;
  }

  async function runAnalysis(rawText: string) {
    const localError = validateClientSide(rawText);
    if (localError) {
      setValidationError(localError);
      setApiError(null);
      return;
    }

    setValidationError(null);
    setApiError(null);
    setSaveError(null);
    setSavedUrl(null);
    setLastSubmittedText(rawText);
    setIsAnalyzing(true);

    try {
      const analyzed = await analyzeRequest(rawText, {
        onWakingUp: setIsWakingUp,
      });
      setResult(analyzed);
      setBriefText(analyzed.brief);
      setChecklistText(analyzed.checklist);
      setQuestions(analyzed.questions);

      // Smoothly scroll to results and move focus to the summary for screen readers
      window.setTimeout(() => {
        resultsAnchorRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
        summaryRef.current?.focus({ preventScroll: true });
      }, 60);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Could not reach the analysis server. Please try again.";
      setApiError(message);
      notify("error", message);
    } finally {
      setIsAnalyzing(false);
    }
  }

  function handleClear() {
    setInputText("");
    setValidationError(null);
    setApiError(null);
    setSaveError(null);
    setSavedUrl(null);
    setResult(null);
  }

  async function handleSave() {
    if (!result || saveDisabledReason) return;

    setIsSaving(true);
    setSaveError(null);

    try {
      const saved = await saveBrief(
        {
          originalText: result.originalText,
          briefText,
          checklistText,
          questions,
        },
        { onWakingUp: setIsWakingUp },
      );
      const origin =
        typeof window !== "undefined" ? window.location.origin : "";
      setSavedUrl(`${origin}/brief/${saved.shareToken}`);
      notify("success", "Brief saved. Private link ready.");
    } catch (err) {
      if (err instanceof ApiError && err.notConfigured) {
        const message = "Saving is not configured on the backend server.";
        setSaveDisabledReason(message);
        notify("info", message);
      } else {
        const message =
          err instanceof ApiError
            ? err.message
            : "Could not save the brief. Please try again.";
        setSaveError(message);
        notify("error", message);
      }
    } finally {
      setIsSaving(false);
    }
  }

  async function handleCopyLink() {
    if (!savedUrl) return;
    try {
      await navigator.clipboard.writeText(savedUrl);
    } catch {
      const el = document.createElement("textarea");
      el.value = savedUrl;
      el.setAttribute("readonly", "");
      el.style.position = "absolute";
      el.style.left = "-9999px";
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
    }
    setLinkCopied(true);
    notify("success", "Private link copied to clipboard.");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        <Hero>
          <InputCard
            value={inputText}
            onChange={(val) => {
              setInputText(val);
              if (validationError) setValidationError(null);
            }}
            onSubmit={() => void runAnalysis(inputText)}
            onSelectExample={(text) => {
              setInputText(text);
              void runAnalysis(text);
            }}
            onClear={handleClear}
            isAnalyzing={isAnalyzing}
            validationError={validationError}
          />

          {isWakingUp && (
            <div
              aria-live="polite"
              className="mt-4 flex items-center gap-2.5 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-900 dark:border-teal-500/40 dark:bg-teal-500/15 dark:text-teal-200"
            >
              <Loader2
                className="h-4 w-4 shrink-0 animate-spin text-teal-600 dark:text-teal-400"
                aria-hidden="true"
              />
              <span>
                Waking up the server, this can take up to a minute the first
                time...
              </span>
            </div>
          )}

          {apiError && (
            <div
              role="alert"
              aria-live="polite"
              className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-200"
            >
              <span className="inline-flex items-center gap-2 font-medium">
                <AlertCircle
                  className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400"
                  aria-hidden="true"
                />
                {apiError}
              </span>
              {lastSubmittedText && (
                <button
                  type="button"
                  onClick={() => void runAnalysis(lastSubmittedText)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-800 transition-colors hover:bg-rose-100 dark:border-rose-500/50 dark:bg-slate-800 dark:text-rose-200 dark:hover:bg-slate-700"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Retry</span>
                </button>
              )}
            </div>
          )}
        </Hero>

        {!result && !isAnalyzing && <HowItWorks />}

        {isAnalyzing && <AnalysisSkeleton />}

        {!isAnalyzing && result && (
          <div
            ref={resultsAnchorRef}
            className="mx-auto max-w-[1440px] scroll-mt-16 space-y-4 px-4 py-5 sm:px-6 lg:px-8"
          >
            <ReviewWorkspace
              originalText={result.originalText}
              findings={result.findings}
              briefText={briefText}
              checklistText={checklistText}
              questions={questions}
              generatedBrief={result.brief}
              generatedChecklist={result.checklist}
              generatedQuestions={result.questions}
              onBriefChange={setBriefText}
              onChecklistChange={setChecklistText}
              onQuestionsChange={setQuestions}
              onNotify={notify}
              summaryRef={summaryRef}
              toolbarActions={
                <button
                  type="button"
                  onClick={() => void handleSave()}
                  disabled={isSaving || saveDisabledReason !== null}
                  className="btn-gradient inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-55"
                >
                  {isSaving ? (
                    <Loader2
                      className="h-3.5 w-3.5 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{isSaving ? "Saving..." : "Save brief"}</span>
                </button>
              }
            />

            {(saveDisabledReason || saveError || savedUrl) && (
              <section
                aria-label="Save status"
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[var(--shadow-card)] sm:p-5 dark:border-slate-700/80 dark:bg-[#101924]"
              >
                {saveDisabledReason && (
                  <p
                    className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm font-medium text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-200"
                    aria-live="polite"
                  >
                    {saveDisabledReason}
                  </p>
                )}

                {saveError && (
                  <p
                    role="alert"
                    aria-live="polite"
                    className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-900 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-200"
                  >
                    {saveError}
                  </p>
                )}

                {savedUrl && (
                  <div
                    className="space-y-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-500/40 dark:bg-emerald-500/10"
                    aria-live="polite"
                  >
                    <p className="text-sm font-semibold text-emerald-950 dark:text-emerald-200">
                      Brief saved. Anyone with this private link can view it.
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={savedUrl}
                        className="flex-1 break-all rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs font-medium text-teal-700 hover:underline dark:border-emerald-500/30 dark:bg-[#090f16] dark:text-teal-300"
                      >
                        {savedUrl}
                      </a>
                      <button
                        type="button"
                        onClick={() => void handleCopyLink()}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-900 transition-colors hover:bg-emerald-100 dark:border-emerald-500/40 dark:bg-slate-800 dark:text-emerald-200 dark:hover:bg-slate-700"
                      >
                        {linkCopied ? (
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>{linkCopied ? "Copied" : "Copy link"}</span>
                      </button>
                    </div>
                  </div>
                )}
              </section>
            )}
          </div>
        )}
      </main>

      <Footer />
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
