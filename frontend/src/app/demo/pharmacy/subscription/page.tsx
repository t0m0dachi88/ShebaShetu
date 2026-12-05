"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, Info, ShieldCheck, Sparkles, XCircle } from "lucide-react";
import {
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  StatusBadge,
} from "@/components/ui/primitives";
import { PHARMACY_PRICING_MODEL, SUBSCRIPTION_PLANS } from "@/data/subscription-plans";
import { useDemo } from "@/context/demo-context";
import { formatBDT } from "@/lib/utils";

export default function PharmacySubscriptionPage() {
  const { state, switchSubscriptionTier } = useDemo();

  const pharmacy =
    state.pharmacies.find((p) => p.id === state.activePharmacyId) ??
    state.pharmacies[0];

  return (
    <div className="space-y-6">
      <PageHeader
        badge={
          <StatusBadge tone="teal">
            Current Demo Plan: {pharmacy.subscriptionTier.toUpperCase()}
          </StatusBadge>
        }
        title="Pharmacy Subscription & Plan Entitlements"
        subtitle="Compare fixed monthly plans and switch demo entitlements to explore each tier."
        actions={
          <Link
            href="/pharmacy/analytics"
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-[10px] text-xs sm:text-sm font-semibold bg-[var(--surface-tinted)] text-[var(--color-primary)] border border-[var(--border-default)] hover:opacity-90"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            Test Premium AI Insights
          </Link>
        }
      />

      <section className="rounded-[16px] border border-[var(--border-default)] bg-[var(--surface-card)] p-5 sm:p-6 shadow-[var(--shadow-xs)] space-y-4">
        <div className="flex items-start gap-3">
          <Info
            className="w-5 h-5 text-[var(--color-primary)] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <h2 className="text-base font-bold text-[var(--color-heading)]">
              Simple, fixed monthly pricing
            </h2>
            <p className="text-xs sm:text-sm text-[var(--color-body)] leading-relaxed">
              {PHARMACY_PRICING_MODEL.summary}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 text-xs sm:text-sm">
          <span className="rounded-full border border-[var(--status-success-border)] bg-[var(--status-success-bg)] px-3 py-1.5 font-semibold text-[var(--status-success-fg)]">
            No per-order commission
          </span>
          <span className="rounded-full border border-[var(--border-default)] bg-[var(--surface-subtle)] px-3 py-1.5 font-medium text-[var(--color-body)]">
            No customer platform fee
          </span>
          <span className="rounded-full border border-[var(--border-default)] bg-[var(--surface-subtle)] px-3 py-1.5 font-medium text-[var(--color-body)]">
            Sales volume does not affect price
          </span>
        </div>
        <p className="text-xs text-[var(--color-muted)]">
          {PHARMACY_PRICING_MODEL.commission} {PHARMACY_PRICING_MODEL.salesReporting}
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {SUBSCRIPTION_PLANS.map((plan) => {
          const isCurrent = pharmacy.subscriptionTier === plan.id;

          return (
            <section
              key={plan.id}
              className={`rounded-[16px] border p-5 sm:p-6 flex flex-col justify-between shadow-[var(--shadow-xs)] ${
                isCurrent
                  ? "border-[var(--color-primary)] bg-[var(--surface-card)] ring-2 ring-[var(--color-primary)]/15"
                  : "border-[var(--border-default)] bg-[var(--surface-card)]"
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
                  <span className="text-sm text-[var(--color-muted)]"> / month</span>
                  <p className="mt-1.5 text-xs text-[var(--color-body)] leading-relaxed">
                    {plan.tagline}
                  </p>
                </div>

                <ul className="space-y-2.5 border-t border-[var(--border-default)] pt-4 text-xs sm:text-sm text-[var(--color-body)]">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <CheckCircle2
                        className="w-4 h-4 text-[var(--color-primary)] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                  {!plan.entitlements.aiRestockingIntelligence ? (
                    <li className="flex items-start gap-2 text-[var(--color-muted)]">
                      <XCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>Simulated AI restocking intelligence</span>
                    </li>
                  ) : null}
                </ul>
              </div>

              <div className="mt-6 border-t border-[var(--border-default)] pt-4 space-y-3">
                <p className="text-[11px] text-[var(--color-muted)] leading-snug">
                  {plan.pricingNote}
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
            </section>
          );
        })}
      </div>

      <p className="text-xs text-[var(--color-muted)]">
        Demo only: changing a plan updates simulated feature access. It does not create a real subscription or process a payment.
      </p>
    </div>
  );
}
