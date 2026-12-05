import React from "react";
import {
  CheckCircle2,
  Compass,
  Globe2,
  Handshake,
  Scale,
  ShieldCheck,
} from "lucide-react";
import {
  FeatureCard,
  LinkButton,
  SectionHeading,
  StatusBadge,
} from "@/components/ui/primitives";

export const metadata = {
  title: "About & Mission",
};

export default function AboutPage() {
  return (
    <div>
      <section className="surface-hero-mesh border-b border-[var(--border-default)] py-14 sm:py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <StatusBadge tone="teal">Mission & Platform Positioning</StatusBadge>
          <h1 className="font-display mt-4 text-3xl sm:text-5xl font-semibold text-[var(--color-heading)] tracking-tight max-w-3xl">
            Connecting fragmented healthcare resources across Bangladesh
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[var(--color-body)] max-w-3xl leading-relaxed">
            ShebaSetu (<span translate="no">সেবাসেতু</span> —{" "}
            <em>One Bridge. Connected Healthcare.</em>) is designed as a
            practical discovery and coordination platform that helps people
            locate medicines, voluntary blood donors, blood banks, and planned
            emergency transport without claiming to replace licensed providers
            or clinical professionals.
          </p>
        </div>
      </section>

      <section className="py-16 bg-white border-b border-[var(--border-default)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <FeatureCard
            icon={<Compass className="w-5 h-5" aria-hidden="true" />}
            title="Vision"
            description="Build a connected healthcare resource network in Bangladesh where essential medicines, voluntary donor support, and emergency transport are easier to discover, verify, and coordinate."
          />
          <FeatureCard
            icon={<Handshake className="w-5 h-5" aria-hidden="true" />}
            title="Strategic Balance"
            description="ShebaSetu Pharma provides sustainable recurring SaaS revenue from pharmacy subscriptions (BDT 500–1,000/mo), while ShebaSetu Blood operates as a 100% free community and social-impact service."
          />
          <FeatureCard
            icon={<Scale className="w-5 h-5" aria-hidden="true" />}
            title="Clear Operational Boundary"
            description="ShebaSetu does not own pharmacies, medicine warehouses, blood banks, or ambulance fleets, and never diagnoses conditions, prescribes doses, or determines medical donor eligibility."
          />
        </div>
      </section>

      <section className="py-16 bg-[var(--surface-subtle)] border-b border-[var(--border-default)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Sustainable Development Goals"
            title="Honest, measurable alignment with UN SDGs"
            description="Impact is evaluated through verifiable coordination milestones rather than unverified national claims or raw registration counts."
          />

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-[14px] border border-[var(--border-default)] p-6 space-y-3">
              <StatusBadge tone="success">Primary Alignment</StatusBadge>
              <h3 className="text-xl font-bold text-[var(--color-heading)]">
                SDG 3 — Good Health & Well-being (Target 3.8)
              </h3>
              <p className="text-sm text-[var(--color-body)] leading-relaxed">
                Supports Universal Health Coverage access goals by reducing
                friction in locating essential medicines at neighbourhood
                pharmacies and organizing hospital-verified voluntary blood
                coordination.
              </p>
              <ul className="pt-2 space-y-1.5 text-xs text-[var(--color-body)]">
                <li className="flex items-center gap-2">
                  <CheckCircle2
                    className="w-4 h-4 text-[var(--color-primary)] shrink-0"
                    aria-hidden="true"
                  />
                  Tracked via confirmed medicine pickups & inventory accuracy
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2
                    className="w-4 h-4 text-[var(--color-primary)] shrink-0"
                    aria-hidden="true"
                  />
                  Tracked via facility-confirmed blood request fulfillments (not
                  mere sign-ups)
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-[14px] border border-[var(--border-default)] p-6 space-y-3">
              <StatusBadge tone="info">Secondary Alignment</StatusBadge>
              <h3 className="text-xl font-bold text-[var(--color-heading)]">
                SDG 17 — Partnerships for the Goals (Target 17.17)
              </h3>
              <p className="text-sm text-[var(--color-body)] leading-relaxed">
                Designed to collaborate with university donor clubs, NGOs,
                foundations, corporate CSR sponsors, licensed pharmacies, and
                authorized hospital transfusion centres.
              </p>
              <ul className="pt-2 space-y-1.5 text-xs text-[var(--color-body)]">
                <li className="flex items-center gap-2">
                  <Globe2
                    className="w-4 h-4 text-[var(--color-primary)] shrink-0"
                    aria-hidden="true"
                  />
                  Sponsors never receive private donor data or preferential
                  matching
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck
                    className="w-4 h-4 text-[var(--color-primary)] shrink-0"
                    aria-hidden="true"
                  />
                  All clinical decisions remain with qualified medical
                  professionals
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 rounded-[16px] border border-[var(--border-strong)] bg-[var(--neutral-50)] p-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold text-[var(--color-heading)]">
              Explore the working screening prototype
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[var(--color-body)]">
              Inspect how independent pharmacies transition from paper ledgers
              to digital stock and how customer reservations synchronize
              inventory automatically.
            </p>
          </div>
          <LinkButton href="/login" variant="primary" size="lg">
            Open Interactive Demo
          </LinkButton>
        </div>
      </section>
    </div>
  );
}
