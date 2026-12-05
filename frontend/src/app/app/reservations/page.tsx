"use client";

import React, { useEffect, useRef, useState } from "react";
import { Bell, PackageCheck, X } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  DangerButton,
  EmptyState,
  LinkButton,
  PageHeader,
  StatusBadge,
  TextButton,
} from "@/components/ui/primitives";
import { useAuth } from "@/context/auth-context";
import { useDemo } from "@/context/demo-context";
import { useLanguage } from "@/context/language-context";
import { cn, formatBDT, formatDateTime } from "@/lib/utils";
import type { Reservation } from "@/types/shebasetu";

const cleanArea = (area: string) => area.replace(/\s*\(Illustrative\)/, "");

const STATUS_META: Record<
  Reservation["status"],
  { label: string; tone: "warning" | "success" | "teal" | "danger" | "neutral" }
> = {
  pending: { label: "Pharmacy Review", tone: "warning" },
  confirmed: { label: "Ready for Collection", tone: "success" },
  collected: { label: "Collected & Paid", tone: "teal" },
  rejected: { label: "Not Accepted", tone: "danger" },
  cancelled: { label: "Cancelled", tone: "neutral" },
  failed: { label: "Not Collected", tone: "neutral" },
};

function FiveStepPickupBar({ status }: { status: Reservation["status"] }) {
  const { t } = useLanguage();
  const steps = [
    t("Submitted", "অনুরোধ জমা"),
    t("Pharmacy Review", "ফার্মেসি যাচাই"),
    t("Reserved", "সংরক্ষিত"),
    t("Preparing", "প্রস্তুত হচ্ছে"),
    t("Ready", "সংগ্রহের জন্য প্রস্তুত"),
  ];

  let completedUpTo = -1;
  if (status === "pending") {
    completedUpTo = 1;
  } else if (status === "confirmed" || status === "collected") {
    completedUpTo = 4;
  }

  if (completedUpTo < 0) return null;

  return (
    <ol
      aria-label={t(
        "5-step reservation pickup progress",
        "৫-ধাপের ওষুধ সংগ্রহ অগ্রগতি"
      )}
      className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-center text-[11px]"
    >
      {steps.map((stepLabel, idx) => {
        const active = idx <= completedUpTo;
        return (
          <li
            key={stepLabel}
            className={cn(
              "rounded-[8px] py-1.5 px-2 font-semibold border transition-colors",
              active
                ? "bg-[var(--surface-tinted)] border-[var(--color-primary)]/45 text-[var(--color-primary)]"
                : "ss-recessed border-transparent text-[var(--color-muted)]"
            )}
          >
            {stepLabel}
          </li>
        );
      })}
    </ol>
  );
}

export default function PatientReservationsPage() {
  const { user } = useAuth();
  const { state, cancelExistingReservation, markNotificationsRead } = useDemo();
  const { t } = useLanguage();
  const [cancelTarget, setCancelTarget] = useState<Reservation | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!notifOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (!notifRef.current?.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setNotifOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      window.removeEventListener("keydown", onKey);
    };
  }, [notifOpen]);

  const myReservations = state.reservations.filter((r) =>
    user ? r.customerName.startsWith(user.name) : false
  );
  const activeReservations = myReservations.filter(
    (r) => r.status === "pending" || r.status === "confirmed"
  );
  const pastReservations = myReservations.filter(
    (r) => r.status !== "pending" && r.status !== "confirmed"
  );

  const updates = state.notifications.filter((n) => n.audience === "customer");
  const unreadCount = updates.filter((n) => !n.read).length;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <PageHeader
        title={t(
          "Reservations & Pickup Tracking",
          "ওষুধ রিজার্ভেশন ও সংগ্রহ ট্র্যাকিং"
        )}
        subtitle={t(
          "Show your reservation ID and pickup code at the pharmacy counter — pay directly in person.",
          "ফার্মেসি কাউন্টারে রিজার্ভেশন আইডি ও পিকআপ কোড দেখান এবং সরাসরি পরিশোধ করুন।"
        )}
        actions={
          <div className="flex items-center gap-2">
            {/* Notification Bell Popover Trigger */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-expanded={notifOpen}
                aria-haspopup="dialog"
                aria-label={t(
                  unreadCount > 0
                    ? `Status updates (${unreadCount} unread)`
                    : "Status updates",
                  "স্ট্যাটাস আপডেট"
                )}
                className="relative inline-flex items-center justify-center h-9 w-9 rounded-[8px] border border-[var(--border-strong)] bg-[var(--surface-card)] text-[var(--color-heading)] hover:bg-[var(--surface-elevated)] transition-colors"
              >
                <Bell className="w-4 h-4" aria-hidden="true" />
                {unreadCount > 0 ? (
                  <span className="absolute -top-1.5 -right-1.5 min-w-4 h-4 px-1 rounded-full bg-[var(--color-primary)] text-white text-[10px] font-bold flex items-center justify-center leading-none tabular-nums">
                    {unreadCount}
                  </span>
                ) : null}
              </button>

              {notifOpen ? (
                <div
                  role="dialog"
                  aria-label={t("Status updates", "স্ট্যাটাস আপডেট")}
                  className="absolute left-0 sm:left-auto sm:right-0 mt-2 w-[min(22rem,calc(100vw-2rem))] rounded-[12px] bg-[var(--surface-card)] border border-[var(--border-strong)] shadow-[var(--shadow-md)] overflow-hidden z-50"
                >
                  <div className="px-4 py-3 border-b border-[var(--border-default)] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Bell
                        className="w-4 h-4 text-[var(--color-primary)] shrink-0"
                        aria-hidden="true"
                      />
                      <h2 className="text-sm font-bold text-[var(--color-heading)]">
                        {t("Status updates", "স্ট্যাটাস আপডেট")}
                      </h2>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {unreadCount > 0 ? (
                        <TextButton
                          className="text-xs"
                          onClick={() => markNotificationsRead("customer")}
                        >
                          {t("Mark all read", "সব পঠিত")}
                        </TextButton>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        aria-label={t("Close status updates", "বন্ধ করুন")}
                        className="p-1 rounded-[6px] text-[var(--color-muted)] hover:text-[var(--color-heading)] hover:bg-[var(--surface-elevated)]"
                      >
                        <X className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="max-h-80 overflow-y-auto">
                    {updates.length === 0 ? (
                      <p className="px-4 py-6 text-center text-xs text-[var(--color-muted)]">
                        {t("No updates yet.", "এখনও কোনো আপডেট নেই।")}
                      </p>
                    ) : (
                      <ul className="divide-y divide-[var(--border-default)]">
                        {updates.slice(0, 8).map((n) => (
                          <li
                            key={n.id}
                            className={cn(
                              "px-4 py-3 text-xs",
                              !n.read && "bg-[var(--surface-tinted)]"
                            )}
                          >
                            <p className="font-semibold text-[var(--color-heading)]">
                              {n.title}
                            </p>
                            <p className="mt-0.5 text-[var(--color-body)] leading-relaxed">
                              {n.message}
                            </p>
                            <p className="mt-1 text-[10px] text-[var(--color-muted)] tabular-nums">
                              {formatDateTime(n.createdAt)}
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <p className="px-4 py-2.5 border-t border-[var(--border-default)] bg-[var(--surface-subtle)] text-[11px] text-[var(--color-muted)]">
                    {t(
                      "In-app prototype updates only — no real SMS or push message is sent.",
                      "শুধুমাত্র ইন-অ্যাপ প্রোটোটাইপ আপডেট — কোনো বাস্তব SMS পাঠানো হয় না।"
                    )}
                  </p>
                </div>
              ) : null}
            </div>

            <LinkButton href="/app/medicines" variant="secondary" size="sm">
              {t("Find another medicine", "অন্য ওষুধ খুঁজুন")}
            </LinkButton>
          </div>
        }
      />

      {myReservations.length === 0 ? (
        <EmptyState
          icon={<PackageCheck className="w-5 h-5" aria-hidden="true" />}
          title="No reservations yet"
          description="Search for a medicine or scan a prescription to reserve packs at a nearby pharmacy."
          action={
            <LinkButton href="/app/medicines" variant="primary" size="sm">
              Browse medicines
            </LinkButton>
          }
        />
      ) : null}

      {activeReservations.length > 0 ? (
        <section className="space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
            Active Pickups ({activeReservations.length})
          </h2>
          {activeReservations.map((r) => (
            <article
              key={r.id}
              className="ss-glass-card rounded-[12px] p-5 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 space-y-0.5">
                  <span className="font-mono text-xs font-semibold text-[var(--color-primary)] tabular-nums">
                    {r.id}
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-[var(--color-heading)]">
                    {r.medicineName} ({r.quantity} pack
                    {r.quantity === 1 ? "" : "s"})
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--color-body)]">
                    Pickup at: <strong>{r.pharmacyName}</strong> ·{" "}
                    {cleanArea(r.pharmacyArea)} · Pay at counter:{" "}
                    <strong className="text-[var(--color-heading)] tabular-nums">
                      {formatBDT(r.totalAmount)}
                    </strong>
                  </p>
                </div>
                <StatusBadge tone={STATUS_META[r.status].tone}>
                  {STATUS_META[r.status].label}
                </StatusBadge>
              </div>

              <FiveStepPickupBar status={r.status} />

              {r.status === "confirmed" ? (
                <div className="ss-recessed rounded-[10px] p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[var(--color-muted)]">
                      Counter Pickup Code
                    </p>
                    <p className="font-mono text-2xl font-bold tracking-wide text-[var(--color-heading)] tabular-nums">
                      {r.pickupCode}
                    </p>
                  </div>
                  <div className="sm:text-right">
                    <p className="text-xs font-semibold text-[var(--color-muted)]">
                      Pay directly at counter
                    </p>
                    <p className="text-lg font-bold text-[var(--color-primary)] tabular-nums">
                      {formatBDT(r.totalAmount)}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-xs sm:text-sm text-[var(--color-body)]">
                  Waiting for <strong>{r.pharmacyName}</strong> to confirm.
                  Nothing is charged and stock is held once they accept. (Switch
                  to the Pharmacy Portal from the top role selector to confirm it
                  live.)
                </p>
              )}

              {r.requiresPrescriptionReview ? (
                <p className="text-xs font-medium text-[var(--status-warning-fg)]">
                  Bring a valid prescription — the pharmacist checks it before
                  dispensing.
                </p>
              ) : null}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-[11px] text-[var(--color-muted)] tabular-nums">
                  Requested {formatDateTime(r.createdAt)}
                </span>
                <DangerButton size="sm" onClick={() => setCancelTarget(r)}>
                  Cancel reservation
                </DangerButton>
              </div>
            </article>
          ))}
        </section>
      ) : null}

      {pastReservations.length > 0 ? (
        <section className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
            Past History ({pastReservations.length})
          </h2>
          <ul className="ss-glass-card rounded-[12px] divide-y divide-[var(--border-default)] overflow-hidden">
            {pastReservations.map((r) => (
              <li
                key={r.id}
                className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[var(--color-heading)]">
                    <span className="font-mono text-xs text-[var(--color-primary)] mr-1.5 tabular-nums">
                      {r.id}
                    </span>
                    {r.quantity} × {r.medicineName}
                  </p>
                  <p className="text-xs text-[var(--color-muted)]">
                    {r.pharmacyName} · {formatBDT(r.totalAmount)}
                    {r.rejectionReason ? ` · ${r.rejectionReason}` : ""}
                  </p>
                </div>
                <StatusBadge tone={STATUS_META[r.status].tone}>
                  {STATUS_META[r.status].label}
                </StatusBadge>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel this reservation?"
        description={
          cancelTarget?.stockReserved
            ? `The ${cancelTarget.quantity} pack(s) held at ${cancelTarget.pharmacyName} will be released back to available stock.`
            : "The pharmacy hasn't confirmed yet, so nothing is held. Your request will be withdrawn."
        }
        confirmLabel="Cancel reservation"
        cancelLabel="Keep it"
        tone="danger"
        onConfirm={() => {
          if (cancelTarget)
            cancelExistingReservation(cancelTarget.id, "customer");
        }}
        onClose={() => setCancelTarget(null)}
      />
    </div>
  );
}
