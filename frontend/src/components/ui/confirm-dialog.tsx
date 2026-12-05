"use client";

import React, { useEffect } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import {
  DangerButton,
  PrimaryButton,
  SecondaryButton,
} from "@/components/ui/primitives";
import { useDemo } from "@/context/demo-context";

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Keep Current",
  tone = "primary",
  onConfirm,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "primary" | "danger";
  onConfirm: () => void;
  onClose: () => void;
  children?: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overscroll-contain"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="w-full max-w-md bg-[var(--surface-card)] rounded-[14px] border border-[var(--border-strong)] shadow-[var(--shadow-md)] p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <h2
            id="confirm-dialog-title"
            className="text-lg font-bold text-[var(--color-heading)]"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1.5 rounded-lg text-[var(--color-muted)] hover:text-[var(--color-heading)] hover:bg-[var(--neutral-100)]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        <p className="mt-2 text-sm text-[var(--color-body)] leading-relaxed">
          {description}
        </p>
        {children ? <div className="mt-4">{children}</div> : null}
        <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5">
          <SecondaryButton size="sm" onClick={onClose}>
            {cancelLabel}
          </SecondaryButton>
          {tone === "danger" ? (
            <DangerButton
              size="sm"
              onClick={() => {
                onConfirm();
                onClose();
              }}
            >
              {confirmLabel}
            </DangerButton>
          ) : (
            <PrimaryButton
              size="sm"
              onClick={() => {
                onConfirm();
                onClose();
              }}
            >
              {confirmLabel}
            </PrimaryButton>
          )}
        </div>
      </div>
    </div>
  );
}

export function ToastRegion() {
  const { toasts, dismissToast } = useDemo();
  const activeToast = toasts[0];

  useEffect(() => {
    if (!activeToast) return;

    const duration =
      activeToast.tone === "danger"
        ? 7000
        : activeToast.tone === "warning"
          ? 6000
          : 4500;
    const timeoutId = window.setTimeout(
      () => dismissToast(activeToast.id),
      duration
    );

    return () => window.clearTimeout(timeoutId);
  }, [activeToast?.id, activeToast?.tone, dismissToast]);

  if (!activeToast) return null;

  const toneClasses =
    activeToast.tone === "success"
      ? "border-[var(--status-success-border)] bg-[var(--surface-card)] text-[var(--color-heading)]"
      : activeToast.tone === "danger"
        ? "border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] text-[var(--status-danger-fg)]"
        : activeToast.tone === "warning"
          ? "border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] text-[var(--status-warning-fg)]"
          : "border-[var(--status-info-border)] bg-[var(--surface-card)] text-[var(--color-heading)]";

  const icon =
    activeToast.tone === "success" ? (
      <CheckCircle2
        className="w-4 h-4 text-[var(--status-success-fg)] shrink-0 mt-0.5"
        aria-hidden="true"
      />
    ) : activeToast.tone === "danger" || activeToast.tone === "warning" ? (
      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
    ) : (
      <Info
        className="w-4 h-4 text-[var(--color-primary)] shrink-0 mt-0.5"
        aria-hidden="true"
      />
    );

  return (
    <div
      aria-live={activeToast.tone === "danger" ? "assertive" : "polite"}
      aria-atomic="true"
      className="fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
    >
      <div
        key={activeToast.id}
        role={activeToast.tone === "danger" ? "alert" : "status"}
        className={`pointer-events-auto flex items-start gap-2.5 rounded-[12px] border px-4 py-3 shadow-[var(--shadow-md)] text-sm font-medium ${toneClasses}`}
      >
        {icon}
        <span className="flex-1 leading-snug">{activeToast.title}</span>
        <button
          type="button"
          onClick={() => dismissToast(activeToast.id)}
          aria-label="Dismiss notification"
          className="p-1 rounded hover:bg-black/5 text-[var(--color-muted)]"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
