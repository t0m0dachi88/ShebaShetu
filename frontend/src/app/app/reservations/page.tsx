"use client";

import React, { useState } from "react";
import { Bell, PackageCheck } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  DangerButton,
  EmptyState,
  LinkButton,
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

/* 5-Step Segmented Progress Bar matching Unified Prototype UX */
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
    completedUpTo = 1; // Submitted + Pharmacy Review active
  } else if (status === "confirmed" || status === "collected") {
    completedUpTo = 4; // All 5 steps lit up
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
                : "ss-recessed text-[var(--color-muted)]"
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
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-primary)]">
            {t(
              "In-Person Collection · Pay at Pharmacy",
              "সরাসরি সংগ্রহ · ফার্মেসি কাউন্টারে পরিশোধ"
            )}
          </p>
          <h1 className="font-display mt-1 text-2xl sm:text-3xl font-semibold text-[var(--color-heading)]">
            {t(
              "My Medicine Reservations & Pickup Tracking",
              "আমার ওষুধ রিজার্ভেশন ও সংগ্রহ ট্র্যাকিং"
            )}
          </h1>
          <p className="mt-1 text-sm text-[var(--color-body)]">
            {t(
              "Zero online payment or platform fee. Show your reservation ID and pickup code at the pharmacy counter.",
              "কোনো অনলাইন পেমেন্ট বা অতিরিক্ত ফি নেই। ফার্মেসি কাউন্টারে রিজার্ভেশন আইডি ও পিকআপ কোড দেখান।"
            )}
          </p>
        </div>
        <LinkButton href="/app/medicines" variant="secondary" size="sm">
          {t("Find another medicine", "অন্য ওষুধ খুঁজুন")}
        </LinkButton>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 space-y-6">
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
                  className="ss-glass-card rounded-[18px] p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 space-y-0.5">
                      <span className="text-xs font-bold text-[var(--color-primary)] tabular-nums">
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
                    <div className="ss-recessed rounded-[12px] p-4 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold text-[var(--color-muted)]">
                          Counter Pickup Code
                        </p>
                        <p className="text-2xl font-extrabold tracking-wide text-[var(--color-heading)] tabular-nums">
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
                      Nothing is charged and stock is held once they accept.
                      (Switch to the Pharmacy Portal from the top role selector
                      to confirm it live.)
                    </p>
                  )}

                  {r.requiresPrescriptionReview ? (
                    <p className="text-xs font-medium text-[var(--status-warning-fg)]">
                      Bring a valid prescription — the pharmacist checks it
                      before dispensing.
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
              <ul className="ss-glass-card rounded-[16px] divide-y divide-[var(--border-default)] overflow-hidden">
                {pastReservations.map((r) => (
                  <li
                    key={r.id}
                    className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--color-heading)]">
                        <span className="text-xs text-[var(--color-primary)] mr-1.5 tabular-nums">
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
        </div>

        {/* Simulated Notifications */}
        <aside className="xl:col-span-4 ss-glass-card rounded-[18px] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--color-heading)] flex items-center gap-2">
              <Bell
                className="w-4 h-4 text-[var(--color-primary)]"
                aria-hidden="true"
              />
              Status updates
            </h2>
            {unreadCount > 0 ? (
              <TextButton
                className="text-xs"
                onClick={() => markNotificationsRead("customer")}
              >
                Mark all read
              </TextButton>
            ) : null}
          </div>

          {updates.length === 0 ? (
            <p className="text-sm text-[var(--color-muted)]">No updates yet.</p>
          ) : (
            <ul className="space-y-2.5">
              {updates.slice(0, 6).map((n) => (
                <li
                  key={n.id}
                  className={cn(
                    "rounded-[11px] p-3 text-xs border",
                    n.read
                      ? "ss-recessed"
                      : "bg-[var(--surface-tinted)] border-[var(--border-strong)]"
                  )}
                >
                  <p className="font-semibold text-[var(--color-heading)]">
                    {n.title}
                  </p>
                  <p className="mt-0.5 text-[var(--color-body)] leading-relaxed">
                    {n.message}
                  </p>
                  <p className="mt-1 text-[10px] text-[var(--color-muted)]">
                    {formatDateTime(n.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}

          <p className="text-[11px] text-[var(--color-muted)]">
            In-app prototype updates only — no real SMS or push message is sent.
          </p>
        </aside>
      </div>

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
