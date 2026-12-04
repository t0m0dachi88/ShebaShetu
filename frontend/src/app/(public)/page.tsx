"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Ambulance,
  ArrowRight,
  Building2,
  Check,
  HeartHandshake,
  MapPin,
  ShieldCheck,
  Store,
} from "lucide-react";
import { LinkButton } from "@/components/ui/primitives";
import { useDemo } from "@/context/demo-context";
import { formatBDT } from "@/lib/utils";

export default function LandingPage() {
  const { state } = useDemo();
  const [previewMedId, setPreviewMedId] = useState("med-napa-500");

  const previewCatalog = state.catalogue.slice(0, 4);
  const selectedMed =
    state.catalogue.find((m) => m.id === previewMedId) ?? state.catalogue[0];

  const previewRows = state.pharmacies.slice(0, 3).map((pharma) => {
    const inv = state.inventory.find(
      (i) => i.pharmacyId === pharma.id && i.medicineId === selectedMed.id
    );
    return { pharma, inv };
  });

  return (
    <div>
      {/* 1. EDITORIAL HERO */}
      <section className="surface-hero-mesh border-b border-[var(--border-default)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 space-y-6">
              <p className="text-sm font-semibold text-[var(--color-primary)]">
                <span translate="no">সেবাসেতু</span> · One Bridge. Connected
                Healthcare.
              </p>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold text-[var(--color-heading)] leading-[1.08]">
                Healthcare access, made simpler.
              </h1>

              <p className="text-base sm:text-lg text-[var(--color-body)] leading-relaxed max-w-xl">
                ShebaSetu connects patients with nearby pharmacies to check real
                stock and reserve medicines for in-person pickup, equips
                independent shops to move smoothly off paper ledgers, and
                coordinates voluntary blood donation free of charge.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <LinkButton href="/demo" variant="primary" size="lg">
                  Explore the Demo
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </LinkButton>
                <LinkButton href="/how-it-works" variant="secondary" size="lg">
                  See How It Works
                </LinkButton>
              </div>

              <dl className="pt-6 border-t border-[var(--paper-border)] grid grid-cols-1 sm:grid-cols-3 gap-5 text-xs">
                <div>
                  <dt className="font-bold text-[var(--color-heading)] text-sm">
                    Zero buyer fees
                  </dt>
                  <dd className="mt-1 text-[var(--color-muted)] leading-snug">
                    Reserve online, collect in person, pay the pharmacy
                    directly.
                  </dd>
                </div>
                <div>
                  <dt className="font-bold text-[var(--color-heading)] text-sm">
                    Digital &amp; paper-ready
                  </dt>
                  <dd className="mt-1 text-[var(--color-muted)] leading-snug">
                    Supports live digital shelves plus manual shelf checks
                    during onboarding.
                  </dd>
                </div>
                <div>
                  <dt className="font-bold text-[var(--color-heading)] text-sm">
                    Free blood network
                  </dt>
                  <dd className="mt-1 text-[var(--color-muted)] leading-snug">
                    Hospital-verified requests with private, mutual-consent
                    chat.
                  </dd>
                </div>
              </dl>
            </div>

            {/* Right Interactive Product Frame */}
            <div className="lg:col-span-6">
              <div className="bg-white rounded-[20px] border border-[var(--border-strong)] shadow-[var(--shadow-md)] overflow-hidden">
                <div className="px-5 py-3.5 bg-[#121212] border-b border-[#262626] text-white flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <span
                      className="w-2 h-2 rounded-full bg-[#34D399]"
                      aria-hidden="true"
                    />
                    ShebaSetu Pharma · Nearby Availability
                  </div>
                  <span className="text-[11px] text-white/75">
                    Interactive sample
                  </span>
                </div>

                <div className="p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[var(--color-muted)]">
                      Try switching medicine:
                    </span>
                    <span className="text-xs font-semibold text-[var(--color-heading)] inline-flex items-center gap-1">
                      <MapPin
                        className="w-3.5 h-3.5 text-[var(--color-primary)]"
                        aria-hidden="true"
                      />
                      Dhanmondi, Dhaka
                    </span>
                  </div>

                  <div
                    role="group"
                    aria-label="Preview medicine selector"
                    className="flex flex-wrap gap-2"
                  >
                    {previewCatalog.map((item) => {
                      const active = item.id === selectedMed.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setPreviewMedId(item.id)}
                          aria-pressed={active}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                            active
                              ? "bg-[var(--color-primary)] text-white border-[var(--color-primary)]"
                              : "bg-[var(--surface-elevated)] text-[var(--color-heading)] border-[var(--border-strong)] hover:bg-[var(--surface-tinted)]"
                          }`}
                        >
                          {item.name}
                        </button>
                      );
                    })}
                  </div>

                  <div className="rounded-[12px] bg-[var(--surface-subtle)] border border-[#D1E8E3] px-4 py-3 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[var(--color-heading)]">
                        {selectedMed.name}
                      </p>
                      <p className="text-xs text-[var(--color-muted)]">
                        {selectedMed.genericName} · {selectedMed.packLabel}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[var(--color-primary)]">
                      Exact match
                    </span>
                  </div>

                  <ul className="divide-y divide-[var(--border-default)] border border-[var(--border-default)] rounded-[12px] overflow-hidden">
                    {previewRows.map(({ pharma, inv }) => (
                      <li
                        key={pharma.id}
                        className="px-4 py-3.5 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div>
                          <p className="text-sm font-bold text-[var(--color-heading)] flex items-center gap-1.5">
                            {pharma.name}
                            <ShieldCheck
                              className="w-3.5 h-3.5 text-[var(--color-primary)] shrink-0"
                              aria-hidden="true"
                            />
                          </p>
                          <p className="text-xs text-[var(--color-muted)]">
                            {pharma.distanceKm} km ·{" "}
                            {pharma.inventoryMode === "digital"
                              ? "Digital inventory"
                              : "Checks shelf on request"}
                          </p>
                        </div>

                        <div className="flex items-center gap-3 sm:justify-end">
                          {pharma.inventoryMode === "digital" && inv ? (
                            <>
                              <span className="text-sm font-bold text-[var(--color-heading)] tabular-nums">
                                {formatBDT(inv.price)}
                              </span>
                              <span
                                className={`text-xs font-semibold ${
                                  inv.availableStock > inv.lowStockThreshold
                                    ? "text-[var(--status-success-fg)]"
                                    : "text-[var(--status-warning-fg)]"
                                }`}
                              >
                                {inv.availableStock} in stock
                              </span>
                            </>
                          ) : (
                            <span className="text-xs font-semibold text-[var(--status-info-fg)]">
                              Ask for stock
                            </span>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>

                  <div className="pt-1 flex items-center justify-between gap-3 text-xs">
                    <span className="text-[var(--color-muted)]">
                      Connected live to Pharmacy Portal state
                    </span>
                    <Link
                      href={`/demo/customer?q=${encodeURIComponent(
                        selectedMed.name
                      )}`}
                      className="font-bold text-[var(--color-primary)] hover:underline inline-flex items-center gap-1"
                    >
                      Try reserving {selectedMed.name}
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. EDITORIAL REALITY VS. APPROACH (WARM PAPER BAND — NO CARD SPAM) */}
      <section className="bg-[var(--surface-warm)] border-b border-[var(--paper-border)] py-16 lg:py-22">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--color-heading)] leading-tight">
              Built around how neighbourhood pharmacies actually work
            </h2>
            <p className="mt-3 text-base text-[var(--color-body)] leading-relaxed">
              Most small pharmacies in Bangladesh still run on handwritten stock
              registers and walk-in counter sales. Software only works if it
              meets them where they are.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
            {/* Left: The Everyday Problem */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-[var(--color-muted)] pb-3 border-b border-[var(--paper-border)]">
                What breaks today
              </h3>
              <ul className="divide-y divide-[var(--paper-border)]">
                {[
                  {
                    title: "Wasted trips between pharmacies",
                    body: "Families call or walk shop to shop without knowing which nearby counter actually holds the exact strength and pack.",
                  },
                  {
                    title: "Paper stock registers stay invisible",
                    body: "Independent pharmacies cannot jump overnight to complex POS systems, leaving their real inventory unsearchable.",
                  },
                  {
                    title: "Walk-in sales make online lists stale",
                    body: "Without a 3-second way to log counter sales, digital listings quickly show medicines that already sold out.",
                  },
                  {
                    title: "Chaotic public blood appeals",
                    body: "Unverified social posts expose donor phone numbers and keep ringing volunteers long after blood is arranged.",
                  },
                ].map((item) => (
                  <li key={item.title} className="py-4 first:pt-1">
                    <p className="text-base font-bold text-[var(--color-heading)]">
                      {item.title}
                    </p>
                    <p className="mt-1 text-sm text-[var(--color-body)] leading-relaxed">
                      {item.body}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right: How ShebaSetu Solves It */}
            <div className="bg-white rounded-[18px] border border-[var(--border-default)] p-6 sm:p-8 shadow-[var(--shadow-sm)] space-y-4">
              <h3 className="text-sm font-bold text-[var(--color-primary)] pb-3 border-b border-[var(--border-default)]">
                How ShebaSetu bridges the gap
              </h3>
              <ul className="divide-y divide-[var(--border-default)]">
                {[
                  {
                    title: "Digital shelves + manual shelf checks",
                    body: "Digitized pharmacies show live counts immediately; onboarding pharmacies answer quick manual checks — never faking stock.",
                  },
                  {
                    title: "Photo-based register digitisation with human review",
                    body: "Owners photograph paper ledgers to generate draft records, resolve flagged unclear lines, and verify shelves before going live.",
                  },
                  {
                    title: "Automatic reservation & counter synchronization",
                    body: "Accepted pickups move units to Reserved; barcode or QR-assisted counter sales deduct stock in seconds so records stay truthful.",
                  },
                  {
                    title: "Verified, privacy-first community blood coordination",
                    body: "Searches consenting donors and blood banks separately, verifies requests with hospitals, and hides phone numbers until mutual consent.",
                  },
                ].map((item) => (
                  <li
                    key={item.title}
                    className="py-4 first:pt-1 flex items-start gap-3"
                  >
                    <span className="mt-1 w-5 h-5 rounded-full bg-[var(--surface-tinted)] text-[var(--color-primary)] flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-base font-bold text-[var(--color-heading)]">
                        {item.title}
                      </p>
                      <p className="mt-1 text-sm text-[var(--color-body)] leading-relaxed">
                        {item.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 3. ASYMMETRIC ECOSYSTEM SHOWCASE (PHARMA + BLOOD FEATURED, RESCUE + CARE HONEST) */}
      <section className="py-16 lg:py-22 bg-[var(--paper-canvas)] border-b border-[var(--border-default)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--color-heading)] leading-tight">
                One platform, disciplined release stages
              </h2>
              <p className="mt-2.5 text-base text-[var(--color-body)]">
                Pharma builds the commercial SaaS foundation, Blood serves the
                community free of charge, Rescue comes next, and hospital bed
                tracking remains postponed.
              </p>
            </div>
            <LinkButton href="/solutions" variant="secondary" size="sm">
              Full platform architecture
            </LinkButton>
          </div>

          {/* Primary Asymmetric Pair */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* ShebaSetu Pharma — Featured Deep Ink Panel (7 cols) */}
            <div className="lg:col-span-7 surface-ocean-rich text-white rounded-[20px] p-7 sm:p-9 flex flex-col justify-between gap-8 shadow-[var(--shadow-md)]">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#9CE5DB]">
                  <Store className="w-4 h-4" aria-hidden="true" />
                  Flagship Commercial Module · Full Interactive Demo
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white">
                  ShebaSetu Pharma
                </h3>
                <p className="text-sm sm:text-base text-white/80 leading-relaxed max-w-xl">
                  Medicine discovery, verified in-person pickup reservations,
                  register digitisation, barcode/QR counter sales, and
                  sales-based pharmacy subscriptions capped at BDT 1,000/month —
                  with zero customer fees and zero per-order commissions.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <LinkButton
                  href="/demo/customer"
                  variant="primary"
                  className="bg-[#0EA59D] hover:bg-[#0B8F88]"
                >
                  Open Customer App
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </LinkButton>
                <Link
                  href="/demo/pharmacy"
                  className="inline-flex items-center justify-center gap-2 h-10 px-4 text-sm font-semibold rounded-[11px] bg-white/12 hover:bg-white/20 text-white border border-white/20 transition-colors"
                >
                  Open Pharmacy Portal
                </Link>
              </div>
            </div>

            {/* ShebaSetu Blood — Warm Blush / Dark Obsidian Crimson Panel (5 cols) */}
            <div className="lg:col-span-5 surface-blood-panel rounded-[20px] p-7 sm:p-9 flex flex-col justify-between gap-8">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#C81E3A]">
                  <HeartHandshake className="w-4 h-4" aria-hidden="true" />
                  Free Community Service · Interactive Preview
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--color-heading)]">
                  ShebaSetu Blood
                </h3>
                <p className="text-sm sm:text-base text-[var(--color-body)] leading-relaxed">
                  100% free donor and blood-bank coordination with hospital
                  verification, Private Connect mutual-consent phone sharing,
                  and a proposed 3-month facility donation cooldown.
                </p>
              </div>

              <div>
                <Link
                  href="/demo/blood"
                  className="inline-flex items-center justify-center gap-2 h-10 px-4 text-sm font-semibold rounded-[11px] bg-[#C81E3A] hover:bg-[#A61730] text-white transition-colors"
                >
                  Explore Blood Coordination
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          {/* Honest Planned & Postponed Strip */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-[14px] bg-white border border-[var(--border-default)] p-5 flex items-start justify-between gap-4">
              <div className="space-y-1.5">
                <p className="text-xs font-bold text-[#B45309] inline-flex items-center gap-1.5">
                  <Ambulance className="w-4 h-4" aria-hidden="true" />
                  Planned next module
                </p>
                <h3 className="text-base font-bold text-[var(--color-heading)]">
                  ShebaSetu Rescue
                </h3>
                <p className="text-sm text-[var(--color-body)]">
                  Ambulance capability discovery and provider dispatch
                  coordination. Monetization remains intentionally open.
                </p>
              </div>
              <Link
                href="/demo/rescue"
                className="text-xs font-bold text-[var(--color-primary)] hover:underline whitespace-nowrap shrink-0 mt-1"
              >
                View flow →
              </Link>
            </div>

            <div className="rounded-[14px] bg-[var(--neutral-50)] border border-[var(--border-default)] p-5 space-y-1.5">
              <p className="text-xs font-bold text-[var(--color-muted)] inline-flex items-center gap-1.5">
                <Building2 className="w-4 h-4" aria-hidden="true" />
                Future expansion only · Postponed
              </p>
              <h3 className="text-base font-bold text-[var(--color-heading)]">
                ShebaSetu Care (ICU / CCU)
              </h3>
              <p className="text-sm text-[var(--color-body)]">
                Hospital bed tracking is explicitly postponed to future roadmap
                phases so initial launch stays focused on Pharma and Blood.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. CLEAN HORIZONTAL STEPPER (NO BOXED CARDS) */}
      <section className="py-16 lg:py-22 bg-white border-b border-[var(--border-default)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--color-heading)]">
              From search to pickup in five clear steps
            </h2>
            <p className="mt-2.5 text-base text-[var(--color-body)]">
              No online payment friction or delivery markups in the initial
              release — just verified availability before you step out.
            </p>
          </div>

          <ol className="mt-12 grid grid-cols-1 md:grid-cols-5 gap-8">
            {[
              {
                n: "1",
                title: "Search medicine",
                desc: "Find by brand, generic name, or prescription photo assist.",
              },
              {
                n: "2",
                title: "Verify stock",
                desc: "See digital counts immediately or ask a pharmacy to check.",
              },
              {
                n: "3",
                title: "Choose quantity",
                desc: "Pick the exact packs you need and submit a pickup request.",
              },
              {
                n: "4",
                title: "Pharmacy holds it",
                desc: "Acceptance moves your packs from Available to Reserved.",
              },
              {
                n: "5",
                title: "Collect & pay",
                desc: "Show your pickup code, pay the counter directly, done.",
              },
            ].map((step) => (
              <li
                key={step.n}
                className="border-t-2 border-[var(--border-default)] pt-4 space-y-2"
              >
                <span className="text-xs font-bold text-[var(--color-primary)] tabular-nums">
                  Step {step.n}
                </span>
                <h3 className="text-base font-bold text-[var(--color-heading)]">
                  {step.title}
                </h3>
                <p className="text-sm text-[var(--color-body)] leading-relaxed">
                  {step.desc}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 5. FINAL EDITORIAL CTA */}
      <section className="py-16 lg:py-20 surface-ocean-rich text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white">
            Walk through the live connected prototype
          </h2>
          <p className="text-base text-white/80 max-w-2xl mx-auto">
            No sign-up needed. Switch freely between Customer, Pharmacy, Blood,
            and Admin roles in one shared browser session, and reset at any
            time.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <LinkButton
              href="/demo"
              variant="primary"
              size="lg"
              className="bg-[#0EA59D] hover:bg-[#0B8F88]"
            >
              Open Role Selection Hub
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </LinkButton>
            <Link
              href="/demo/customer"
              className="inline-flex items-center justify-center h-12 px-6 text-base font-semibold rounded-[12px] bg-[#1A1A1A] text-white border border-[#333333] hover:bg-[#262626] transition-colors"
            >
              Try Customer Search
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
