"use client";

import React from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Info,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";
import {
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  StatusBadge,
} from "@/components/ui/primitives";
import { SUBSCRIPTION_PLANS } from "@/data/subscription-plans";
import { useDemo } from "@/context/demo-context";
import { formatBDT } from "@/lib/utils";

export default function PharmacySubscriptionPage() {
  const { state, switchSubscriptionTier } = useDemo();

  const pharmacy =
    state.pharmacies.find((p) => p.id === state.activePharmacyId) ??
    state.pharmacies[0];

  const pharmacySales = state.sales.filter((s) => s.pharmacyId === pharmacy.id);
  const completedShebaSetuSales = pharmacySales
    .filter((s) => s.channel === "shebasetu_pickup")
    .reduce((sum, s) => sum + s.totalAmount, 0);
  const offlineRecordedSales = pharmacySales
    .filter((s) => s.channel !== "shebasetu_pickup")
    .reduce((sum, s) => sum + s.totalAmount, 0);
  const cancelledOrRejectedCount = state.reservations.filter(
    (r) =>
      r.pharmacyId === pharmacy.id &&
      (r.status === "cancelled" ||
        r.status === "rejected" ||
        r.status === "failed")
  ).length;

  return (
    <div className="space-y-6">
      <PageHeader
        badge={
          <StatusBadge tone="teal">
            Current Demo Plan: {pharmacy.subscriptionTier.toUpperCase()}
          </StatusBadge>
        }
        title="Pharmacy Subscription & Plan Entitlements"
        subtitle="Switch demo plans in one click to test feature access across Basic, Growth, and Premium tiers."
        actions={
          <Link
            href="/demo/pharmacy/analytics"
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-[10px] text-xs sm:text-sm font-semibold bg-[var(--surface-tinted)] text-[var(--color-primary)] border border-[#BDDCD6] hover:bg-[#dceee9]"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            Test Premium AI Insights
          </Link>
        }
      />

      {/* Sales-Based Billing Transparency Panel */}
      <section className="bg-white rounded-[16px] border border-[var(--border-default)] p-5 sm:p-6 shadow-[var(--shadow-xs)] space-y-4">
        <div className="flex items-start gap-3">
          <Info
            className="w-5 h-5 text-[var(--color-primary)] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <h2 className="text-base font-bold text-[var(--color-heading)]">
              How ShebaSetu&apos;s Sales-Based Monthly Subscription Works
            </h2>
            <p className="text-xs sm:text-sm text-[var(--color-body)] leading-relaxed">
              Monthly billing is anchored between <strong>BDT 500</strong> and a
              strict cap of <strong>BDT 1,000/month</strong> based solely on{" "}
              <strong>completed, non-refunded ShebaSetu pickup orders</strong>{" "}
              (exact sales thresholds pending pilot validation). Feature access
              follows the selected plan.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          <div className="rounded-[12px] bg-[var(--surface-subtle)] border border-[#C6E3DD] p-3.5">
            <p className="text-xs text-[var(--color-muted)]">
              Completed ShebaSetu Pickups
            </p>
            <p className="mt-1 text-lg font-extrabold text-[var(--color-heading)] tabular-nums">
              {formatBDT(completedShebaSetuSales)}
            </p>
            <p className="text-[11px] text-[var(--color-primary)] font-semibold">
              Counts toward subscription band
            </p>
          </div>

          <div className="rounded-[12px] bg-[var(--neutral-50)] border border-[var(--border-default)] p-3.5">
            <p className="text-xs text-[var(--color-muted)]">
              Recorded Offline Counter Sales
            </p>
            <p className="mt-1 text-lg font-extrabold text-[var(--color-heading)] tabular-nums">
              {formatBDT(offlineRecordedSales)}
            </p>
            <p className="text-[11px] text-[var(--color-muted)]">
              BDT 0 billing impact (sync & AI only)
            </p>
          </div>

          <div className="rounded-[12px] bg-[var(--neutral-50)] border border-[var(--border-default)] p-3.5">
            <p className="text-xs text-[var(--color-muted)]">
              Cancelled / Uncollected Orders
            </p>
            <p className="mt-1 text-lg font-extrabold text-[var(--color-heading)] tabular-nums">
              {cancelledOrRejectedCount} orders
            </p>
            <p className="text-[11px] text-[var(--color-muted)]">
              Never counted toward subscription
            </p>
          </div>

          <div className="rounded-[12px] bg-[var(--neutral-50)] border border-[var(--border-default)] p-3.5">
            <p className="text-xs text-[var(--color-muted)]">
              Per-Order Commission / Buyer Fee
            </p>
            <p className="mt-1 text-lg font-extrabold text-[var(--status-success-fg)] tabular-nums">
              0% · BDT 0
            </p>
            <p className="text-[11px] text-[var(--color-muted)]">
              Customer pays pharmacy directly
            </p>
          </div>
        </div>
      </section>

      {/* Plan Comparison Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {SUBSCRIPTION_PLANS.map((plan) => {
          const isCurrent = pharmacy.subscriptionTier === plan.id;

          return (
            <div
              key={plan.id}
              className={`rounded-[16px] border p-6 flex flex-col justify-between shadow-[var(--shadow-xs)] ${
                isCurrent
                  ? "border-[var(--color-primary)] bg-white ring-2 ring-[var(--color-primary)]/20"
                  : "border-[var(--border-default)] bg-white"
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-xl font-extrabold text-[var(--color-heading)]">
                    {plan.name}
                  </h2>
                  {isCurrent ? (
                    <StatusBadge tone="success">Current Demo Plan</StatusBadge>
                  ) : plan.id === "premium" ? (
                    <StatusBadge tone="teal">Includes AI Restock</StatusBadge>
                  ) : null}
                </div>

                <div>
                  <span className="text-3xl font-extrabold text-[var(--color-heading)] tabular-nums">
                    {formatBDT(plan.monthlyPriceBDT)}
                  </span>
                  <span className="text-sm text-[var(--color-muted)]">
                    {" "}
                    / month
                  </span>
                  <p className="mt-1.5 text-xs text-[var(--color-body)] leading-relaxed">
                    {plan.tagline}
                  </p>
                </div>

                <ul className="space-y-2.5 pt-3 border-t border-[var(--border-default)] text-xs sm:text-sm text-[var(--color-body)]">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <CheckCircle2
                        className="w-4 h-4 text-[var(--color-primary)] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                  {!plan.entitlements.aiRestockingIntelligence ? (
                    <li className="flex items-start gap-2 text-[var(--color-muted)]">
                      <XCircle
                        className="w-4 h-4 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>Simulated AI restocking intelligence</span>
                    </li>
                  ) : null}
                </ul>
              </div>

              <div className="mt-6 pt-4 border-t border-[var(--border-default)] space-y-3">
                <p className="text-[11px] text-[var(--color-muted)] leading-snug">
                  {plan.salesBandNote}
                </p>
                {isCurrent ? (
                  <SecondaryButton disabled className="w-full">
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                    Active for {pharmacy.name}
                  </SecondaryButton>
                ) : (
                  <PrimaryButton
                    className="w-full"
                    onClick={() => switchSubscriptionTier(pharmacy.id, plan.id)}
                  >
                    Switch Demo to {plan.name}
                  </PrimaryButton>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
