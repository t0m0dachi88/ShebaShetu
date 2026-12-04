"use client";

import React, { useState } from "react";
import {
  Ambulance,
  ArrowRight,
  Building2,
  CheckCircle2,
  Info,
  RotateCcw,
} from "lucide-react";
import {
  LinkButton,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  StatusBadge,
} from "@/components/ui/primitives";

const RESCUE_FLOW_STEPS = [
  {
    id: 1,
    title: "Select Location & Ambulance Requirements",
    detail:
      "Customer or caregiver enters pickup/destination corridor and selects vehicle requirement (e.g., Standard Transport vs. Life-Support Equipped).",
  },
  {
    id: 2,
    title: "Discover Nearby Participating Providers",
    detail:
      "ShebaSetu lists independent verified ambulance operators — ShebaSetu does not own or operate an ambulance fleet.",
  },
  {
    id: 3,
    title: "Inspect Verified Vehicle Capabilities",
    detail:
      "Displays verified equipment capability and provider-reported availability before requesting dispatch.",
  },
  {
    id: 4,
    title: "Request Ambulance & Await Provider Confirmation",
    detail:
      "If the first provider declines or is busy, the seeker immediately loops back to select another nearby participating provider.",
  },
  {
    id: 5,
    title: "Provider Dispatches & Updates Journey Status",
    detail:
      "Once confirmed, dispatch status updates through arrival and journey completion.",
  },
];

export default function RescuePlannedConceptPage() {
  const [activeStep, setActiveStep] = useState(1);
  const [providerAccepted, setProviderAccepted] = useState<boolean | null>(
    null
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <PageHeader
        badge={
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge tone="warning">
              Planned Next Module — Product Specification Pending
            </StatusBadge>
            <StatusBadge tone="neutral">
              Monetization & Provider Rules Open
            </StatusBadge>
          </div>
        }
        title="ShebaSetu Rescue — Planned Ambulance Coordination Concept"
        subtitle="Previewing the intended provider discovery and confirmation sequence while keeping unconfirmed commercial and operational rules transparently marked as planned."
        actions={
          <LinkButton href="/demo/customer" variant="primary" size="sm">
            Return to Active Pharma Demo
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </LinkButton>
        }
      />

      {/* Transparent Scope Notice */}
      <div className="rounded-[14px] bg-[#FFFDF7] border border-[var(--status-warning-border)] p-5 flex items-start gap-3">
        <Info
          className="w-5 h-5 text-[var(--status-warning-fg)] shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <div className="space-y-1 text-xs sm:text-sm text-[var(--color-body)]">
          <p className="font-bold text-[var(--color-heading)]">
            Planned Module Boundary (No Fabricated Pricing or Live Dispatch)
          </p>
          <p>
            Following ShebaSetu&apos;s confirmed roadmap, <strong>Pharma</strong>{" "}
            and <strong>Blood</strong> are the initial modules,{" "}
            <strong>Rescue</strong> is the next module to plan (no commission,
            subscription, or booking fee is assumed yet), and{" "}
            <strong>ShebaSetu Care (ICU/CCU/NICU/PICU/HDU)</strong> is postponed
            to future expansion only.
          </p>
        </div>
      </div>

      {/* Interactive Flowchart Walkthrough (Matches Mermaid Diagram 4) */}
      <section className="bg-white rounded-[16px] border border-[#FDE68A] border-t-4 border-t-[#D97706] p-6 sm:p-8 shadow-[var(--shadow-sm)] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-lg sm:text-xl font-bold text-[var(--color-heading)] flex items-center gap-2">
            <Ambulance
              className="w-5 h-5 text-[var(--color-primary)]"
              aria-hidden="true"
            />
            Planned Rescue Coordination Flow Walkthrough
          </h2>
          <SecondaryButton
            size="sm"
            onClick={() => {
              setActiveStep(1);
              setProviderAccepted(null);
            }}
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Restart Walkthrough
          </SecondaryButton>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {RESCUE_FLOW_STEPS.map((step) => {
            const isCurrent = activeStep === step.id;
            const isDone = activeStep > step.id;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => setActiveStep(step.id)}
                className={`text-left rounded-[12px] border p-4 transition-colors ${
                  isCurrent
                    ? "border-[var(--color-primary)] bg-[var(--surface-subtle)] ring-1 ring-[var(--color-primary)]"
                    : isDone
                    ? "border-[#BFE0DA] bg-white"
                    : "border-[var(--border-default)] bg-[var(--neutral-50)]"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-[var(--color-primary)] tabular-nums">
                    Stage {step.id}
                  </span>
                  {isDone ? (
                    <CheckCircle2
                      className="w-4 h-4 text-[var(--status-success-fg)]"
                      aria-hidden="true"
                    />
                  ) : null}
                </div>
                <p className="text-xs sm:text-sm font-bold text-[var(--color-heading)] leading-snug">
                  {step.title}
                </p>
              </button>
            );
          })}
        </div>

        {/* Active Step Inspector including the Provider Confirms? Yes/No Branch */}
        <div className="rounded-[14px] bg-[var(--neutral-50)] border border-[var(--border-default)] p-5 sm:p-6 space-y-4">
          <h3 className="text-base font-bold text-[var(--color-heading)]">
            Stage {activeStep}: {RESCUE_FLOW_STEPS[activeStep - 1].title}
          </h3>
          <p className="text-sm text-[var(--color-body)] leading-relaxed">
            {RESCUE_FLOW_STEPS[activeStep - 1].detail}
          </p>

          {activeStep === 4 ? (
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <PrimaryButton
                size="sm"
                onClick={() => {
                  setProviderAccepted(true);
                  setActiveStep(5);
                }}
              >
                Simulate: Provider Confirms (Yes → Dispatch)
              </PrimaryButton>
              <SecondaryButton
                size="sm"
                onClick={() => {
                  setProviderAccepted(false);
                  setActiveStep(2);
                }}
              >
                Simulate: Provider Declines (No → Find Another Provider)
              </SecondaryButton>
            </div>
          ) : activeStep < 5 ? (
            <div className="pt-2">
              <PrimaryButton
                size="sm"
                onClick={() => setActiveStep((prev) => Math.min(5, prev + 1))}
              >
                Next Stage
              </PrimaryButton>
            </div>
          ) : (
            <p className="text-xs font-semibold text-[var(--status-success-fg)]">
              {providerAccepted
                ? "Simulated branch: Booking confirmed → Provider dispatches ambulance → Dispatch status updated → Journey completed."
                : "End of planned dispatch concept sequence."}
            </p>
          )}
        </div>
      </section>

      {/* Postponed Care Note */}
      <section className="bg-white rounded-[16px] border border-[var(--border-default)] p-6 flex items-start gap-3">
        <Building2
          className="w-5 h-5 text-[var(--color-muted)] shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <div className="space-y-1">
          <h2 className="text-base font-bold text-[var(--color-heading)]">
            Future Expansion Only: ShebaSetu Care (Not Initial Release)
          </h2>
          <p className="text-xs sm:text-sm text-[var(--color-body)]">
            ICU, CCU, NICU, PICU, and HDU bed availability tracking is isolated
            to future roadmap expansion and intentionally excluded from the
            initial release.
          </p>
        </div>
      </section>
    </div>
  );
}
