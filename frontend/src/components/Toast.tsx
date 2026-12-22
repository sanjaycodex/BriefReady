"use client";

import { useEffect } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

export type ToastVariant = "success" | "error" | "info";

export interface ToastMessage {
  id: number;
  variant: ToastVariant;
  text: string;
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(onDismiss, 3200);
    return () => window.clearTimeout(timer);
  }, [toast, onDismiss]);

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed bottom-4 right-4 z-50 flex max-w-sm flex-col gap-2"
    >
      {toast && (
        <div
          role={toast.variant === "error" ? "alert" : "status"}
          className={`pointer-events-auto animate-fade-in flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-[var(--shadow-elevated)] backdrop-blur-md ${
            toast.variant === "success"
              ? "border-emerald-200 bg-white/95 text-emerald-900 dark:border-emerald-500/40 dark:bg-[#101924]/95 dark:text-emerald-200"
              : toast.variant === "error"
                ? "border-rose-200 bg-white/95 text-rose-900 dark:border-rose-500/40 dark:bg-[#101924]/95 dark:text-rose-200"
                : "border-teal-200 bg-white/95 text-slate-900 dark:border-teal-500/40 dark:bg-[#101924]/95 dark:text-teal-100"
          }`}
        >
          {toast.variant === "success" ? (
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
          ) : toast.variant === "error" ? (
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400"
              aria-hidden="true"
            />
          ) : (
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400"
              aria-hidden="true"
            />
          )}
          <span className="flex-1">{toast.text}</span>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss notification"
            className="rounded p-0.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
