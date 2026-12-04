import React from "react";
import {
  Ambulance,
  ArrowRight,
  Building2,
  CheckCircle2,
  HeartHandshake,
  Layers,
  ShieldCheck,
  Store,
  XCircle,
} from "lucide-react";
import {
  LinkButton,
  SectionHeading,
  StatusBadge,
} from "@/components/ui/primitives";
import { SUBSCRIPTION_PLANS } from "@/data/subscription-plans";
import { formatBDT } from "@/lib/utils";

export const metadata = {
  title: "Solutions & Ecosystem",
};

export default function SolutionsPage() {
  return (
    <div>
      {/* Header */}
      <section className="surface-hero-mesh border-b border-[var(--border-default)] py-14 sm:py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <StatusBadge tone="teal">Connected Platform Architecture</StatusBadge>
          <h1 className="font-display mt-4 text-3xl sm:text-5xl font-semibold text-[var(--color-heading)] tracking-tight max-w-3xl">
            Focused healthcare modules built around real provider workflows
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[var(--color-body)] max-w-3xl leading-relaxed">
            ShebaSetu organizes Customer Applications, Provider Portals, and
            Platform Administration over shared verification, privacy, and
            inventory synchronization services.
          </p>
        </div>
      </section>

      {/* Master Architecture Overview (Mirrors Mermaid Diagram 1) */}
      <section className="py-14 bg-white border-b border-[var(--border-default)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="System Blueprint"
            title="Three connected interfaces over shared trust & audit services"
            description="Every module shares unified notifications, role management, location discovery, consent controls, and auditable activity logs."
          />

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-[14px] border border-[var(--border-default)] bg-[var(--neutral-50)] p-5">
              <p className="text-xs font-bold text-[var(--color-primary)]">
                1 · Customer Application
              </p>
              <h3 className="mt-1 text-lg font-bold text-[var(--color-heading)]">
                Patients & Caregivers
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-[var(--color-body)]">
                <li>• Medicine Discovery & In-Person Pickup Reservation</li>
                <li>• Voluntary Blood Requests & Private Connect Chat</li>
                <li>• Ambulance Discovery (Planned Rescue Module)</li>
              </ul>
            </div>

            <div className="rounded-[14px] border border-[var(--border-default)] bg-[var(--neutral-50)] p-5">
              <p className="text-xs font-bold text-[var(--color-primary)]">
                2 · Provider Portals
              </p>
              <h3 className="mt-1 text-lg font-bold text-[var(--color-heading)]">
                Pharmacies, Hospitals & Blood Banks
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-[var(--color-body)]">
                <li>• Pharmacy Dashboard (Stock, Register AI, Barcode/QR Sales)</li>
                <li>• Hospital Request Verification & Donation Reporting</li>
                <li>• Blood Bank Availability & Ambulance Dispatch (Planned)</li>
              </ul>
            </div>

            <div className="rounded-[14px] border border-[var(--border-default)] bg-[var(--neutral-50)] p-5">
              <p className="text-xs font-bold text-[var(--color-primary)]">
                3 · Administration Portal
              </p>
              <h3 className="mt-1 text-lg font-bold text-[var(--color-heading)]">
                Oversight & Ecosystem Integrity
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-[var(--color-body)]">
                <li>• Provider Licence & Hospital Account Verification</li>
                <li>• Standardized Medicine Catalogue & Stale Stock Review</li>
                <li>• Subscription Summaries, Cooldown & SDG Outcome Tracking</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Module 1: ShebaSetu Pharma */}
      <section className="py-16 bg-[var(--surface-subtle)] border-b border-[var(--border-default)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Store
                  className="w-5 h-5 text-[var(--color-primary)]"
                  aria-hidden="true"
                />
                <StatusBadge tone="success">
                  Flagship Commercial Module · Full Demo Implemented
                </StatusBadge>
              </div>
              <h2 className="text-2xl sm:text-4xl font-bold text-[var(--color-heading)]">
                ShebaSetu Pharma
              </h2>
              <p className="mt-2 text-base text-[var(--color-body)] max-w-2xl">
                <em>Find Medicines. Verify Availability. Reserve for Pickup.</em>{" "}
                Designed primarily for small independent neighbourhood
                pharmacies and multi-staff medium pharmacies.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <LinkButton href="/demo/customer" variant="primary">
                Try Customer Flow
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </LinkButton>
              <LinkButton href="/demo/pharmacy" variant="secondary">
                Try Pharmacy Portal
              </LinkButton>
            </div>
          </div>

          {/* Initial Release Boundaries */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-[14px] border border-[var(--border-default)] p-6">
              <h3 className="text-base font-bold text-[var(--color-heading)] flex items-center gap-2">
                <CheckCircle2
                  className="w-5 h-5 text-[var(--status-success-fg)]"
                  aria-hidden="true"
                />
                Included in Initial Release
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[var(--color-body)]">
                <li>• Exact medicine search by brand, generic, strength & dosage form</li>
                <li>• Automatic digital stock discovery + temporary manual shelf confirmation</li>
                <li>• SmartRequest for hard-to-find medicines & multi-pharmacy split preview</li>
                <li>• Photograph-based physical register digitisation with mandatory human review</li>
                <li>• Reservation for in-person collection & direct counter payment</li>
                <li>• Barcode & ShebaSetu QR-assisted offline counter sales sync</li>
                <li>• Premium simulated AI restocking & expiry-aware insights</li>
              </ul>
            </div>

            <div className="bg-white rounded-[14px] border border-[var(--border-default)] p-6">
              <h3 className="text-base font-bold text-[var(--color-heading)] flex items-center gap-2">
                <XCircle
                  className="w-5 h-5 text-[var(--status-danger-fg)]"
                  aria-hidden="true"
                />
                Explicitly Excluded from Initial Release
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[var(--color-body)]">
                <li>• No online payment processing through ShebaSetu</li>
                <li>• No home delivery booking, courier dispatch, or delivery tracking</li>
                <li>• No ShebaSetu-owned delivery fleet or medicine warehouses</li>
                <li>• No customer platform fees or per-order commissions</li>
                <li>• No automated medical diagnosis, prescribing, or substitution</li>
              </ul>
            </div>
          </div>

          {/* Pharma Subscription Model Summary */}
          <div className="bg-white rounded-[16px] border border-[var(--border-strong)] p-6 sm:p-8">
            <div className="max-w-3xl">
              <h3 className="text-xl font-bold text-[var(--color-heading)]">
                Fair Sales-Based Pharmacy Subscription (BDT 500 – 1,000/month cap)
              </h3>
              <p className="mt-1.5 text-sm text-[var(--color-body)]">
                Monthly billing scales with completed, non-refunded ShebaSetu
                pickup orders (never offline counter revenue), capped at BDT
                1,000/month. Customers pay zero platform fees.
              </p>
            </div>
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
              {SUBSCRIPTION_PLANS.map((plan) => (
                <div
                  key={plan.id}
                  className={`rounded-[12px] border p-5 ${
                    plan.highlighted
                      ? "border-[var(--color-primary)] bg-[var(--surface-subtle)]"
                      : "border-[var(--border-default)] bg-white"
                  }`}
                >
                  <div className="flex items-baseline justify-between">
                    <span className="text-base font-bold text-[var(--color-heading)]">
                      {plan.name}
                    </span>
                    <span className="text-lg font-extrabold text-[var(--color-primary)] tabular-nums">
                      {formatBDT(plan.monthlyPriceBDT)}
                      <span className="text-xs font-normal text-[var(--color-muted)]">
                        /mo
                      </span>
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-[var(--color-body)]">
                    {plan.tagline}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Module 2: ShebaSetu Blood */}
      <section className="py-16 bg-white border-b border-[var(--border-default)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <HeartHandshake
                  className="w-5 h-5 text-[var(--color-primary)]"
                  aria-hidden="true"
                />
                <StatusBadge tone="teal">
                  Free Community Service · Interactive Preview
                </StatusBadge>
              </div>
              <h2 className="text-2xl sm:text-4xl font-bold text-[var(--color-heading)]">
                ShebaSetu Blood
              </h2>
              <p className="mt-2 text-base text-[var(--color-body)] max-w-2xl">
                <em>Find Donors. Connect Blood Banks. Coordinate Every Request.</em>{" "}
                100% free for donors, seekers, hospitals, and participating
                blood banks — never a commercial blood marketplace.
              </p>
            </div>
            <LinkButton href="/demo/blood" variant="primary">
              Explore Blood Coordination Preview
            </LinkButton>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                title: "Dual-Source Blood Discovery",
                desc: "Searches consenting voluntary donors and participating blood banks in parallel, displaying responses separately.",
              },
              {
                title: "Hospital Request Verification",
                desc: "Caregivers can start requests immediately as 'Verification pending' while authorized hospital staff confirm clinical authenticity.",
              },
              {
                title: "Smart Geographical Matching",
                desc: "Matches opt-in donors by approximate hospital proximity and availability without ever exposing home addresses.",
              },
              {
                title: "ShebaSetu Private Connect",
                desc: "Request-linked private coordination chat where phone numbers stay hidden unless both donor and requester explicitly consent.",
              },
              {
                title: "9-Stage Request Lifecycle",
                desc: "Tracks requests from Submitted through Coordination underway to hospital/blood-bank confirmed Fulfillment.",
              },
              {
                title: "Facility-Verified History & Cooldown",
                desc: "Distinguishes hospital-reported donations from self-reports and applies a proposed 3-month platform notification cooldown (subject to clinical validation).",
              },
            ].map((f) => (
              <div
                key={f.title}
                className="rounded-[14px] border border-[var(--border-default)] bg-[var(--neutral-50)] p-5"
              >
                <h3 className="text-base font-bold text-[var(--color-heading)]">
                  {f.title}
                </h3>
                <p className="mt-2 text-sm text-[var(--color-body)] leading-relaxed">
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Module 3 & 4: Planned Rescue & Postponed Care */}
      <section className="py-16 bg-[var(--surface-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-[16px] border border-[var(--border-default)] p-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Ambulance
                  className="w-5 h-5 text-[var(--status-warning-fg)]"
                  aria-hidden="true"
                />
                <StatusBadge tone="warning">Planned Next Module</StatusBadge>
              </div>
              <h2 className="text-2xl font-bold text-[var(--color-heading)]">
                ShebaSetu Rescue (Concept Stage)
              </h2>
              <p className="mt-2 text-sm text-[var(--color-body)] leading-relaxed">
                Intended to help patients discover nearby participating
                ambulance operators, inspect verified vehicle capabilities
                (basic vs. life-support equipment), request dispatch, and track
                provider confirmation. ShebaSetu does not own ambulances, and
                Rescue monetization remains undecided.
              </p>
            </div>
            <div className="mt-6">
              <LinkButton href="/demo/rescue" variant="secondary" size="sm">
                Inspect Planned Rescue Flow Diagram
              </LinkButton>
            </div>
          </div>

          <div className="bg-white rounded-[16px] border border-[var(--border-default)] p-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Building2
                  className="w-5 h-5 text-[var(--color-muted)]"
                  aria-hidden="true"
                />
                <StatusBadge tone="neutral">
                  Future Expansion Only — Not Initial Release
                </StatusBadge>
              </div>
              <h2 className="text-2xl font-bold text-[var(--color-heading)]">
                ShebaSetu Care (Hospital Beds Postponed)
              </h2>
              <p className="mt-2 text-sm text-[var(--color-body)] leading-relaxed">
                ICU, CCU, NICU, PICU, and HDU hospital bed availability tracking
                was evaluated and deliberately postponed to a future roadmap
                phase so initial engineering and provider validation remain
                tightly focused on Pharma, Blood, and Rescue.
              </p>
            </div>
            <div className="mt-6 flex items-center gap-2 text-xs text-[var(--color-muted)]">
              <Layers className="w-4 h-4" aria-hidden="true" />
              <span>Deferred until core provider network is established</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
