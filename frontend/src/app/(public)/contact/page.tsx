"use client";

import React, { useState } from "react";
import {
  Building2,
  CheckCircle2,
  ClipboardCheck,
  FlaskConical,
  HeartHandshake,
  Store,
} from "lucide-react";
import { PHARMACY_PRICING_MODEL } from "@/data/subscription-plans";
import {
  FormField,
  LinkButton,
  PrimaryButton,
  SecondaryButton,
  StatusBadge,
} from "@/components/ui/primitives";

export default function ContactPage() {
  const [role, setRole] = useState("Independent Neighbourhood Pharmacy");
  const [orgName, setOrgName] = useState("");
  const [area, setArea] = useState("Dhanmondi, Dhaka");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [submittedRecord, setSubmittedRecord] = useState<{
    ref: string;
    role: string;
    orgName: string;
    area: string;
  } | null>(null);

  const handleSimulatePilotInterest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgName.trim()) {
      setError("Enter a sample pharmacy, hospital, or organization name to preview submission.");
      return;
    }
    setError("");
    setSubmittedRecord({
      ref: `PLT-${Math.floor(1000 + Math.random() * 9000)}`,
      role,
      orgName: orgName.trim(),
      area: area.trim() || "Dhaka Pilot Area",
    });
  };

  return (
    <div>
      <section className="surface-hero-mesh border-b border-[var(--border-default)] py-14 sm:py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <StatusBadge tone="teal">Pilot Validation & Judge Walkthrough</StatusBadge>
          <h1 className="font-display mt-4 text-3xl sm:text-5xl font-semibold text-[var(--color-heading)] tracking-tight max-w-3xl">
            Partner pilot interest & evaluator guide
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[var(--color-body)] max-w-3xl leading-relaxed">
            ShebaSetu is preparing localized pilot validation with neighbourhood
            pharmacies, hospitals, authorized blood banks, and university
            voluntary donor groups. No real personal data is collected on this
            screening prototype.
          </p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Evaluator Quick Checklist */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-[16px] border border-[var(--border-default)] bg-[var(--neutral-50)] p-6 space-y-4">
              <div className="flex items-center gap-2">
                <ClipboardCheck
                  className="w-5 h-5 text-[var(--color-primary)]"
                  aria-hidden="true"
                />
                <h2 className="text-lg font-bold text-[var(--color-heading)]">
                  3-Minute Judge Evaluation Path
                </h2>
              </div>
              <ol className="space-y-3 text-sm text-[var(--color-body)] list-decimal list-inside">
                <li>
                  Open <strong>Customer Demo</strong>, search{" "}
                  <code className="text-xs bg-white px-1.5 py-0.5 rounded border">
                    Napa 500mg
                  </code>{" "}
                  or{" "}
                  <code className="text-xs bg-white px-1.5 py-0.5 rounded border">
                    Seclo 20mg
                  </code>
                  , and submit a pickup reservation.
                </li>
                <li>
                  Request a <strong>Manual Stock Check</strong> from a Type B
                  paper-register pharmacy.
                </li>
                <li>
                  Switch to <strong>Pharmacy Portal</strong> in the top bar,
                  confirm the reservation, and verify Available vs. Reserved
                  stock movement.
                </li>
                <li>
                  Test <strong>Register Digitisation</strong> and{" "}
                  <strong>Barcode / QR Counter Sales</strong>.
                </li>
                <li>
                  Explore <strong>Premium AI Recommendations</strong>,{" "}
                  <strong>Blood Private Connect</strong>, and{" "}
                  <strong>Admin Overview</strong>.
                </li>
              </ol>
              <div className="pt-2">
                <LinkButton href="/login" variant="primary" className="w-full">
                  Start Interactive Evaluation
                </LinkButton>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-[12px] border border-[var(--border-default)] p-4">
                <Store
                  className="w-5 h-5 text-[var(--color-primary)] mb-2"
                  aria-hidden="true"
                />
                <h3 className="text-sm font-bold text-[var(--color-heading)]">
                  Pharmacy Pilot Focus
                </h3>
                <p className="mt-1 text-xs text-[var(--color-body)]">
                  Validating 2-month register digitisation. {PHARMACY_PRICING_MODEL.summary}
                </p>
              </div>
              <div className="rounded-[12px] border border-[var(--border-default)] p-4">
                <HeartHandshake
                  className="w-5 h-5 text-[var(--color-primary)] mb-2"
                  aria-hidden="true"
                />
                <h3 className="text-sm font-bold text-[var(--color-heading)]">
                  Community Blood Partners
                </h3>
                <p className="mt-1 text-xs text-[var(--color-body)]">
                  Validating hospital verification workflows & clinical
                  donation-cooldown rules.
                </p>
              </div>
            </div>
          </div>

          {/* Simulated Local Pilot Expression of Interest Form */}
          <div className="lg:col-span-7">
            <div className="rounded-[16px] border border-[var(--border-strong)] bg-white p-6 sm:p-8 shadow-[var(--shadow-xs)]">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h2 className="text-xl font-bold text-[var(--color-heading)]">
                  Pilot Participation Interest Simulator
                </h2>
                <StatusBadge tone="info" icon={<FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />}>
                  Local Browser Simulation Only
                </StatusBadge>
              </div>
              <p className="text-sm text-[var(--color-body)] mb-6">
                Test how prospective pharmacies, hospitals, blood banks, or
                university donor groups express pilot interest. Entries stay
                strictly in local component memory and are never transmitted.
              </p>

              {submittedRecord ? (
                <div className="rounded-[14px] bg-[var(--surface-subtle)] border border-[#BFE0DA] p-6 space-y-4">
                  <div className="flex items-center gap-2 text-[var(--status-success-fg)] font-bold">
                    <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                    <span>Simulated Pilot Interest Recorded ({submittedRecord.ref})</span>
                  </div>
                  <p className="text-sm text-[var(--color-body)]">
                    Recorded illustrative interest for{" "}
                    <strong>{submittedRecord.orgName}</strong> ({submittedRecord.role}) in{" "}
                    <strong>{submittedRecord.area}</strong>. No external network
                    request or personal data storage occurred.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <SecondaryButton
                      size="sm"
                      onClick={() => {
                        setSubmittedRecord(null);
                        setOrgName("");
                        setNotes("");
                      }}
                    >
                      Submit Another Sample Entry
                    </SecondaryButton>
                    <LinkButton href="/login" variant="primary" size="sm">
                      Go to Interactive Demo
                    </LinkButton>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSimulatePilotInterest} className="space-y-4">
                  <FormField id="pilot-role" label="Participant Category">
                    <select
                      id="pilot-role"
                      name="pilot-role"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-[11px] border border-[var(--border-strong)] text-sm"
                    >
                      <option>Independent Neighbourhood Pharmacy</option>
                      <option>Multi-Staff Medium Pharmacy</option>
                      <option>Hospital Verification Desk</option>
                      <option>Authorized Blood Bank</option>
                      <option>University / CSR / NGO Community Partner</option>
                    </select>
                  </FormField>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField
                      id="pilot-org"
                      label="Sample Organization Name"
                      error={error}
                    >
                      <input
                        id="pilot-org"
                        name="pilot-org"
                        type="text"
                        autoComplete="off"
                        value={orgName}
                        onChange={(e) => {
                          setOrgName(e.target.value);
                          if (error) setError("");
                        }}
                        placeholder="e.g., Rahman Medico (Demo)…"
                        className="w-full h-11 px-3.5 rounded-[11px] border border-[var(--border-strong)] text-sm"
                      />
                    </FormField>

                    <FormField id="pilot-area" label="Illustrative Area">
                      <input
                        id="pilot-area"
                        name="pilot-area"
                        type="text"
                        autoComplete="off"
                        value={area}
                        onChange={(e) => setArea(e.target.value)}
                        placeholder="e.g., Mohammadpur, Dhaka…"
                        className="w-full h-11 px-3.5 rounded-[11px] border border-[var(--border-strong)] text-sm"
                      />
                    </FormField>
                  </div>

                  <FormField
                    id="pilot-notes"
                    label="Workflow Interest Notes (Optional)"
                    hint="Use fictional sample details only."
                  >
                    <textarea
                      id="pilot-notes"
                      name="pilot-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="e.g., Interested in digitising 400 handwritten stock ledger rows…"
                      className="w-full p-3.5 rounded-[11px] border border-[var(--border-strong)] text-sm"
                    />
                  </FormField>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-[var(--color-muted)] flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Simulated local confirmation — no backend submission
                    </span>
                    <PrimaryButton type="submit">
                      Preview Pilot Registration
                    </PrimaryButton>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
