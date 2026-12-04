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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0C2A32]/55 overscroll-contain"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="w-full max-w-md bg-white rounded-[16px] border border-[var(--border-default)] shadow-[var(--shadow-md)] p-6">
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

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
    >
      {toasts.map((toast) => {
        const toneClasses =
          toast.tone === "success"
            ? "border-[var(--status-success-border)] bg-white text-[var(--color-heading)]"
            : toast.tone === "danger"
            ? "border-[var(--status-danger-border)] bg-[#FFF8F7] text-[var(--status-danger-fg)]"
            : toast.tone === "warning"
            ? "border-[var(--status-warning-border)] bg-[#FFFDF8] text-[var(--status-warning-fg)]"
            : "border-[#BDDCD6] bg-white text-[var(--color-heading)]";

        const icon =
          toast.tone === "success" ? (
            <CheckCircle2
              className="w-4 h-4 text-[var(--status-success-fg)] shrink-0 mt-0.5"
              aria-hidden="true"
            />
          ) : toast.tone === "danger" || toast.tone === "warning" ? (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <Info
              className="w-4 h-4 text-[var(--color-primary)] shrink-0 mt-0.5"
              aria-hidden="true"
            />
          );

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-2.5 rounded-[12px] border px-4 py-3 shadow-[var(--shadow-md)] text-sm font-medium ${toneClasses}`}
          >
            {icon}
            <span className="flex-1 leading-snug">{toast.title}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="p-1 rounded hover:bg-black/5 text-[var(--color-muted)]"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
