"use client";

import React, { useState } from "react";
import { CheckCircle2, Clock, ShieldAlert, ShieldCheck } from "lucide-react";
import {
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  StatusBadge,
} from "@/components/ui/primitives";
import { useAuth } from "@/context/auth-context";
import { useDemo } from "@/context/demo-context";
import { formatDateTime } from "@/lib/utils";
import type { BloodRequestStatus } from "@/types/shebasetu";

const LIFECYCLE_OPTIONS: BloodRequestStatus[] = [
  "Submitted",
  "Verification pending",
  "Verified",
  "Searching",
  "Responses received",
  "Coordination underway",
  "Fulfilled",
  "Cancelled",
  "Expired",
];

export default function HospitalVerificationPage() {
  const { user } = useAuth();
  const {
    state,
    toggleHospitalBloodVerification,
    updateBloodRequestStatus,
    recordHospitalVerifiedDonation,
  } = useDemo();

  const req = state.bloodRequest;
  const isVerified = req.verificationStatus === "Hospital-verified";

  const eligibleDonors = state.bloodDonors.filter((d) => !d.cooldownUntil);
  const [selectedDonorId, setSelectedDonorId] = useState(
    eligibleDonors[0]?.id ?? state.bloodDonors[0]?.id ?? ""
  );

  const activeDonor =
    state.bloodDonors.find((d) => d.id === selectedDonorId) ??
    eligibleDonors[0] ??
    state.bloodDonors[0];

  return (
    <div className="space-y-6">
      <PageHeader
        badge={
          <StatusBadge tone="teal">
            {user?.hospitalName || "City General Teaching Hospital (Demo)"}
          </StatusBadge>
        }
        title="Hospital Blood Verification & Donation Reporting"
        subtitle="Verify caregiver emergency blood requests and report completed donations to update facility-verified donor history and trigger the proposed 3-month platform cooldown."
      />

      {/* Panel 1: Emergency Request Verification Queue */}
      <section className="bg-[var(--surface-card)] rounded-[16px] border border-[var(--border-default)] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-[var(--color-muted)] tabular-nums">
                {req.referenceCode}
              </span>
              <StatusBadge tone={isVerified ? "success" : "warning"}>
                {isVerified ? "Hospital-verified" : "Verification pending"}
              </StatusBadge>
              <StatusBadge tone="teal">Status: {req.status}</StatusBadge>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--color-heading)]">
              {req.unitsRequired} unit(s) of {req.bloodGroup} ({req.component})
            </h2>
            <p className="text-xs sm:text-sm text-[var(--color-body)]">
              Facility: <strong>{req.hospitalName}</strong> · {req.hospitalArea}{" "}
              · Submitted {formatDateTime(req.createdAt)}
            </p>
            {req.verifiedBy ? (
              <p className="text-xs text-[var(--status-success-fg)]">
                Verified by {req.verifiedBy}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <label htmlFor="hosp-status-sel" className="sr-only">
              Request lifecycle status
            </label>
            <select
              id="hosp-status-sel"
              value={req.status}
              onChange={(e) =>
                updateBloodRequestStatus(e.target.value as BloodRequestStatus)
              }
              className="h-9 px-3 rounded-[10px] border border-[var(--border-strong)] text-xs font-semibold"
            >
              {LIFECYCLE_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  Status: {st}
                </option>
              ))}
            </select>
            <PrimaryButton size="sm" onClick={toggleHospitalBloodVerification}>
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              {isVerified ? "Revert to Pending" : "Verify Request"}
            </PrimaryButton>
          </div>
        </div>
      </section>

      {/* Panel 2: Facility-Reported Completed Donation & 3-Month Cooldown */}
      <section className="bg-[var(--surface-card)] rounded-[16px] border border-[var(--border-default)] p-6 space-y-5">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-[var(--color-heading)]">
            Report Completed Donation (Triggers Proposed 3-Month Cooldown)
          </h2>
          <p className="text-sm text-[var(--color-body)]">
            A donor&apos;s chat reply never marks a request fulfilled. Select
            the voluntary donor who completed screening and donation at your
            transfusion desk to mark the request <strong>Fulfilled</strong> and
            apply the proposed 3-month notification cooldown.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end gap-3">
          <div className="flex-1 max-w-md">
            <label
              htmlFor="hosp-donor-select"
              className="block text-xs font-semibold text-[var(--color-heading)] mb-1.5"
            >
              Select registered voluntary donor
            </label>
            <select
              id="hosp-donor-select"
              value={activeDonor?.id ?? ""}
              onChange={(e) => setSelectedDonorId(e.target.value)}
              className="w-full h-10 px-3 rounded-[10px] border border-[var(--border-strong)] text-sm font-semibold"
            >
              {state.bloodDonors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.displayName} ({d.bloodGroup})
                  {d.cooldownUntil ? ` — In cooldown until ${d.cooldownUntil}` : ""}
                </option>
              ))}
            </select>
          </div>

          <PrimaryButton
            disabled={!activeDonor || Boolean(activeDonor.cooldownUntil)}
            onClick={() => {
              if (activeDonor) recordHospitalVerifiedDonation(activeDonor.id);
            }}
          >
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            Record Donation &amp; Apply Cooldown
          </PrimaryButton>
        </div>

        {/* Active Cooldown List */}
        <div className="pt-4 border-t border-[var(--border-default)] space-y-2.5">
          <h3 className="text-xs font-bold text-[var(--color-muted)] uppercase tracking-wider">
            Donors Currently in Proposed 3-Month Cooldown
          </h3>
          <div className="space-y-2">
            {state.bloodDonors
              .filter((d) => Boolean(d.cooldownUntil))
              .map((d) => (
                <div
                  key={d.id}
                  className="rounded-[10px] bg-[var(--surface-elevated)] border border-[var(--border-default)] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <span className="font-bold text-[var(--color-heading)]">
                      {d.displayName} ({d.bloodGroup})
                    </span>
                    <span className="ml-2 text-[var(--color-muted)]">
                      · Verified at {d.lastVerifiedDonation?.facility}
                    </span>
                  </div>
                  <StatusBadge tone="warning">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    Cooldown until {d.cooldownUntil}
                  </StatusBadge>
                </div>
              ))}
          </div>
        </div>

        <p className="text-xs text-[var(--color-muted)] flex items-start gap-2">
          <ShieldAlert
            className="w-4 h-4 shrink-0 mt-0.5 text-[var(--color-primary)]"
            aria-hidden="true"
          />
          <span>
            <strong>Clinical qualification:</strong> The 3-month cooldown is a
            proposed platform notification safeguard pending Bangladesh
            regulatory and facility policy validation. Ending cooldown never
            automatically establishes medical eligibility to donate.
          </span>
        </p>
      </section>
    </div>
  );
}
