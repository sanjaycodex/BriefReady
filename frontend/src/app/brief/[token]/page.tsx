"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Copy,
  FileX2,
  Loader2,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { AnalysisSkeleton } from "@/components/AnalysisSkeleton";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { ReviewWorkspace } from "@/components/ReviewWorkspace";
import { Toast, type ToastMessage, type ToastVariant } from "@/components/Toast";
import { ApiError, deleteBrief, getBrief } from "@/lib/api";
import type { Question, SavedBriefResponse } from "@/types";

export default function SavedBriefPage() {
  const params = useParams<{ token: string }>();
  const token = typeof params?.token === "string" ? params.token : "";

  const [loading, setLoading] = useState(true);
  const [isWakingUp, setIsWakingUp] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [saved, setSaved] = useState<SavedBriefResponse | null>(null);
  const [briefText, setBriefText] = useState("");
  const [checklistText, setChecklistText] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);

  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const notify = useCallback((variant: ToastVariant, text: string) => {
    setToast({ id: Date.now(), variant, text });
  }, []);

  const shareUrl =
    typeof window !== "undefined" ? window.location.href : "";

  const loadBrief = useCallback(async () => {
    if (!token) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    setNotFound(false);

    try {
      const data = await getBrief(token, { onWakingUp: setIsWakingUp });
      setSaved(data);
      setBriefText(data.version.briefText);
      setChecklistText(data.version.checklistText);
      setQuestions(data.questions);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setNotFound(true);
      } else {
        setError(
          err instanceof ApiError
            ? err.message
            : "Could not load this brief. Please try again.",
        );
      }
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadBrief();
  }, [loadBrief]);

  useEffect(() => {
    if (!linkCopied) return;
    const timer = window.setTimeout(() => setLinkCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [linkCopied]);

  async function handleCopyShareLink() {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const el = document.createElement("textarea");
      el.value = shareUrl;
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

  async function handleConfirmDelete() {
    if (!token) return;
    setIsDeleting(true);

    try {
      await deleteBrief(token, { onWakingUp: setIsWakingUp });
      setDeleted(true);
      setSaved(null);
      setConfirmingDelete(false);
      notify("success", "Brief deleted.");
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Could not delete this brief. Please try again.";
      notify("error", message);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-5 sm:px-6 lg:px-8">
        {isWakingUp && (
          <div
            aria-live="polite"
            className="mb-6 flex items-center gap-2.5 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-900 dark:border-teal-500/40 dark:bg-teal-500/15 dark:text-teal-200"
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

        {loading && <AnalysisSkeleton />}

        {!loading && deleted && (
          <section
            aria-live="polite"
            className="mx-auto max-w-lg rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-[var(--shadow-card)] dark:border-emerald-500/40 dark:bg-[#101924]"
          >
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
              <Check className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Brief deleted
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
              This saved brief and all associated findings and questions have
              been permanently removed.
            </p>
            <Link
              href="/"
              className="btn-gradient mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to BriefReady</span>
            </Link>
          </section>
        )}

        {!loading && !deleted && notFound && (
          <section
            aria-live="polite"
            className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-[var(--shadow-card)] dark:border-slate-700/80 dark:bg-[#101924]"
          >
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              <FileX2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Brief not found
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
              This link may be invalid, expired, or the brief may have been
              deleted.
            </p>
            <Link
              href="/"
              className="btn-gradient mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Go home</span>
            </Link>
          </section>
        )}

        {!loading && !deleted && !notFound && error && (
          <section
            role="alert"
            aria-live="polite"
            className="mx-auto max-w-lg rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-rose-900 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-200"
          >
            <AlertCircle
              className="mx-auto mb-3 h-7 w-7 text-rose-600 dark:text-rose-400"
              aria-hidden="true"
            />
            <p className="text-sm font-medium">{error}</p>
            <button
              type="button"
              onClick={() => void loadBrief()}
              className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-rose-300 bg-white px-4 py-2 text-xs font-semibold text-rose-800 hover:bg-rose-100 dark:border-rose-500/50 dark:bg-slate-800 dark:text-rose-200 dark:hover:bg-slate-700"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retry</span>
            </button>
          </section>
        )}

        {!loading && !deleted && saved && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6 dark:border-slate-700/80 dark:bg-[#101924]">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                    Saved brief
                  </h1>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    Anyone with this private link can view this brief.
                  </p>
                </div>

                <Link
                  href="/"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Analyse new request</span>
                </Link>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  readOnly
                  aria-label="Private share link"
                  value={shareUrl}
                  onFocus={(e) => e.currentTarget.select()}
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-[#090f16] dark:text-slate-200"
                />
                <button
                  type="button"
                  onClick={() => void handleCopyShareLink()}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 shadow-xs transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                >
                  {linkCopied ? (
                    <Check
                      className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
                      aria-hidden="true"
                    />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{linkCopied ? "Copied" : "Copy link"}</span>
                </button>
              </div>

              <p className="mt-3 rounded-lg border border-amber-200/80 bg-amber-50/70 px-3 py-2 text-xs text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200">
                Saving changes as a new version is coming soon. Edits made here
                apply only to your current Copy or Export.
              </p>
            </div>

            <ReviewWorkspace
              title={saved.title}
              originalText={saved.originalText}
              findings={saved.findings}
              briefText={briefText}
              checklistText={checklistText}
              questions={questions}
              generatedBrief={saved.version.briefText}
              generatedChecklist={saved.version.checklistText}
              generatedQuestions={saved.questions}
              onBriefChange={setBriefText}
              onChecklistChange={setChecklistText}
              onQuestionsChange={setQuestions}
              onNotify={notify}
              toolbarActions={
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(true)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:border-rose-300 hover:bg-rose-50 dark:border-rose-500/40 dark:bg-slate-800 dark:text-rose-300 dark:hover:bg-rose-500/20"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Delete this brief</span>
                </button>
              }
            />
          </div>
        )}
      </main>

      <Footer />

      <ConfirmDialog
        open={confirmingDelete}
        title="Delete this brief?"
        description="This permanently deletes the saved brief, its findings, and its questions. Anyone using this private link will see 'Brief not found'."
        confirmLabel="Confirm delete"
        busy={isDeleting}
        onCancel={() => setConfirmingDelete(false)}
        onConfirm={() => void handleConfirmDelete()}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
