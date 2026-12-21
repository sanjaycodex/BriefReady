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
          className={`pointer-events-auto animate-fade-in flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-[var(--shadow-elevated)] ${
            toast.variant === "success"
              ? "border-emerald-200 bg-white text-emerald-900"
              : toast.variant === "error"
                ? "border-rose-200 bg-white text-rose-900"
                : "border-indigo-200 bg-white text-slate-900"
          }`}
        >
          {toast.variant === "success" ? (
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
          ) : toast.variant === "error" ? (
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
              aria-hidden="true"
            />
          ) : (
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600"
              aria-hidden="true"
            />
          )}
          <span className="flex-1">{toast.text}</span>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss notification"
            className="rounded p-0.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
