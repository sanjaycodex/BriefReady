"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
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
    setResult(null);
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
            />
          </div>
        )}
      </main>

      <Footer />
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
