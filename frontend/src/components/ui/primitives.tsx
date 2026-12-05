"use client";

import React from "react";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Info,
  Search,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/*  Buttons                                                                   */
/* -------------------------------------------------------------------------- */

type ButtonBaseProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  size?: "sm" | "md" | "lg";
};

const sizeClasses = {
  sm: "h-9 px-3.5 text-xs sm:text-sm rounded-[8px]",
  md: "h-10 px-4 text-sm rounded-[9px]",
  lg: "h-11 px-5 text-sm sm:text-base rounded-[10px]",
};

export function PrimaryButton({
  className,
  size = "md",
  children,
  ...props
}: ButtonBaseProps) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex items-center justify-center gap-2 font-semibold text-white bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] active:translate-y-[0.5px] transition-[background-color,transform] duration-150 disabled:opacity-50 disabled:pointer-events-none",
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({
  className,
  size = "md",
  children,
  ...props
}: ButtonBaseProps) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex items-center justify-center gap-2 font-semibold text-[var(--color-heading)] bg-[var(--surface-card)] border border-[var(--border-strong)] hover:bg-[var(--surface-elevated)] active:translate-y-[0.5px] transition-[background-color,border-color,transform] duration-150 disabled:opacity-50 disabled:pointer-events-none",
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function DangerButton({
  className,
  size = "md",
  children,
  ...props
}: ButtonBaseProps) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex items-center justify-center gap-2 font-semibold text-[var(--status-danger-fg)] bg-[var(--status-danger-bg)] border border-[var(--status-danger-border)] hover:bg-[#fbd9d7] active:translate-y-[0.5px] transition-[background-color,transform] duration-150 disabled:opacity-50 disabled:pointer-events-none",
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function TextButton({
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-hover)] hover:underline underline-offset-4 rounded-md px-1.5 py-1 transition-colors disabled:opacity-50 disabled:pointer-events-none",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function LinkButton({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
}: {
  href: string;
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
  className?: string;
  children: React.ReactNode;
}) {
  const variantClasses =
    variant === "primary"
      ? "text-white bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)]"
      : variant === "secondary"
      ? "text-[var(--color-heading)] bg-[var(--surface-card)] border border-[var(--border-strong)] hover:bg-[var(--surface-elevated)]"
      : "text-[var(--color-heading)] hover:bg-[var(--surface-elevated)]";

  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center justify-center gap-2 font-semibold transition-[background-color,border-color,transform] duration-150",
        sizeClasses[size],
        variantClasses,
        className
      )}
    >
      {children}
    </Link>
  );
}

/* -------------------------------------------------------------------------- */
/*  StatusBadge (Always pairs icon + text label — never color alone)          */
/* -------------------------------------------------------------------------- */

export type BadgeTone =
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "neutral"
  | "teal";

export function StatusBadge({
  tone = "neutral",
  children,
  icon,
  className,
}: {
  tone?: BadgeTone;
  children: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}) {
  const styles: Record<BadgeTone, string> = {
    success:
      "text-[var(--status-success-fg)] bg-[var(--status-success-bg)] border-[var(--status-success-border)]",
    warning:
      "text-[var(--status-warning-fg)] bg-[var(--status-warning-bg)] border-[var(--status-warning-border)]",
    danger:
      "text-[var(--status-danger-fg)] bg-[var(--status-danger-bg)] border-[var(--status-danger-border)]",
    info: "text-[var(--status-info-fg)] bg-[var(--status-info-bg)] border-[var(--status-info-border)]",
    teal: "text-[var(--color-heading)] bg-[var(--surface-tinted)] border-[#BDDCD6]",
    neutral:
      "text-[var(--ink-700)] bg-[var(--neutral-100)] border-[var(--border-default)]",
  };

  const defaultIcons: Record<BadgeTone, React.ReactNode> = {
    success: <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    warning: <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    danger: <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    info: <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    teal: <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    neutral: <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full border leading-none whitespace-nowrap shrink-0",
        styles[tone],
        className
      )}
    >
      {icon !== undefined ? icon : defaultIcons[tone]}
      <span className="inline-flex items-center gap-1 whitespace-nowrap">
        {children}
      </span>
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  Headings & Layout Headers                                                 */
/* -------------------------------------------------------------------------- */

export function SectionHeading({
  title,
  description,
  align = "left",
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "max-w-3xl",
        align === "center" ? "mx-auto text-center" : "text-left",
        className
      )}
    >
      <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-[var(--color-heading)] leading-tight">
        {title}
      </h2>
      {description ? (
        <p className="mt-2 text-sm sm:text-base text-[var(--color-body)] leading-relaxed max-w-[68ch]">
          {description}
        </p>
      ) : null}
    </div>
  );
}

export function PageHeader({
  badge,
  title,
  subtitle,
  actions,
}: {
  badge?: React.ReactNode;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pb-5 border-b border-[var(--border-default)]">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-xl sm:text-2xl font-bold text-[var(--color-heading)] tracking-tight">
            {title}
          </h1>
          {badge ? <div className="flex flex-wrap items-center gap-1.5">{badge}</div> : null}
        </div>
        {subtitle ? (
          <p className="text-xs sm:text-sm text-[var(--color-body)] max-w-[70ch]">
            {subtitle}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {actions}
        </div>
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Cards & EmptyState                                                        */
/* -------------------------------------------------------------------------- */

export function FeatureCard({
  icon,
  badge,
  title,
  description,
  footer,
  className,
}: {
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  title: string;
  description: string;
  footer?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col justify-between bg-[var(--surface-card)] border border-[var(--border-default)] rounded-[12px] p-5",
        className
      )}
    >
      <div>
        <div className="flex items-start justify-between gap-3 mb-4">
          {icon ? (
            <div className="w-10 h-10 rounded-[10px] bg-[var(--surface-tinted)] text-[var(--color-primary)] flex items-center justify-center shrink-0">
              {icon}
            </div>
          ) : null}
          {badge ? <div>{badge}</div> : null}
        </div>
        <h3 className="text-base sm:text-lg font-bold text-[var(--color-heading)] leading-snug">
          {title}
        </h3>
        <p className="mt-2 text-sm text-[var(--color-body)] leading-relaxed">
          {description}
        </p>
      </div>
      {footer ? (
        <div className="mt-5 pt-4 border-t border-[var(--border-default)]">
          {footer}
        </div>
      ) : null}
    </div>
  );
}

export function StatCard({
  label,
  value,
  detail,
  icon,
  tone = "default",
}: {
  label: string;
  value: React.ReactNode;
  detail?: string;
  icon?: React.ReactNode;
  tone?: "default" | "mint" | "warning";
}) {
  return (
    <div
      className={cn(
        "rounded-[12px] border p-4 sm:p-5",
        tone === "mint"
          ? "bg-[var(--surface-tinted)] border-[var(--border-strong)]"
          : tone === "warning"
          ? "bg-[var(--status-warning-bg)] border-[var(--status-warning-border)]"
          : "bg-[var(--surface-card)] border-[var(--border-default)]"
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold text-[var(--color-muted)]">
          {label}
        </span>
        {icon ? (
          <span className="text-[var(--color-primary)]" aria-hidden="true">
            {icon}
          </span>
        ) : null}
      </div>
      <div className="mt-2 text-2xl sm:text-3xl font-bold text-[var(--color-heading)] tabular-nums">
        {value}
      </div>
      {detail ? (
        <p className="mt-1.5 text-xs text-[var(--color-muted)] leading-snug">
          {detail}
        </p>
      ) : null}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-[12px] border border-[var(--border-default)] bg-[var(--surface-card)] px-6 py-9 text-center">
      {icon ? (
        <div className="mx-auto mb-3 w-11 h-11 rounded-full bg-[var(--surface-tinted)] text-[var(--color-primary)] flex items-center justify-center">
          {icon}
        </div>
      ) : null}
      <h3 className="text-base font-bold text-[var(--color-heading)]">{title}</h3>
      <p className="mt-1.5 text-sm text-[var(--color-body)] max-w-md mx-auto">
        {description}
      </p>
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  SearchInput & FormField                                                   */
/* -------------------------------------------------------------------------- */

export function SearchInput({
  id,
  label,
  value,
  onChange,
  onClear,
  placeholder = "Search by medicine brand or generic name…",
  className,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (next: string) => void;
  onClear?: () => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={cn("w-full", className)}>
      <label
        htmlFor={id}
        className="block text-sm font-semibold text-[var(--color-heading)] mb-1.5"
      >
        {label}
      </label>
      <div className="relative flex items-center">
        <Search
          className="w-4 h-4 text-[var(--color-muted)] absolute left-3.5 pointer-events-none"
          aria-hidden="true"
        />
        <input
          id={id}
          name={id}
          type="search"
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full h-10 pl-10 pr-10 rounded-[9px] bg-[var(--surface-card)] border border-[var(--border-strong)] text-sm text-[var(--color-heading)] placeholder:text-[var(--color-muted)] focus:border-[var(--color-primary)] transition-colors"
        />
        {value ? (
          <button
            type="button"
            onClick={() => {
              onChange("");
              onClear?.();
            }}
            aria-label="Clear search query"
            className="absolute right-2.5 p-1.5 rounded-md text-[var(--color-muted)] hover:text-[var(--color-heading)] hover:bg-[var(--neutral-100)]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function FormField({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-sm font-semibold text-[var(--color-heading)]"
      >
        {label}
      </label>
      {children}
      {error ? (
        <p role="alert" className="text-xs font-medium text-[var(--status-danger-fg)]">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-[var(--color-muted)]">{hint}</p>
      ) : null}
    </div>
  );
}
