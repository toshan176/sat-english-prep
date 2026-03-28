"use client";

import type { ReactNode } from "react";

interface ResultsModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}

export function ResultsModal({ open, title, onClose, children, footer }: ResultsModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <button
        type="button"
        aria-label="Close results overlay"
        className="absolute inset-0 bg-ink-950/40 backdrop-blur-sm dark:bg-black/60"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="results-title"
        className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-ink-200 bg-white p-6 shadow-card dark:border-ink-700 dark:bg-ink-900 sm:rounded-3xl"
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 id="results-title" className="text-xl font-semibold text-ink-950 dark:text-ink-50">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-ink-500 hover:bg-ink-100 hover:text-ink-900 dark:hover:bg-ink-800 dark:hover:text-ink-100"
          >
            ✕
          </button>
        </div>
        <div className="space-y-4 text-sm text-ink-700 dark:text-ink-300">{children}</div>
        {footer ? (
          <div className="mt-6 border-t border-ink-100 pt-4 dark:border-ink-700">{footer}</div>
        ) : null}
      </div>
    </div>
  );
}
