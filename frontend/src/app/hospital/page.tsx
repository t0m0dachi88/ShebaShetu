"use client";

import React, { useState } from "react";
import { CheckCircle2, Clock, ShieldAlert, ShieldCheck } from "lucide-react";
import {
  PageHeader,
  PrimaryButton,
  StatusBadge,
} from "@/components/ui/primitives";
import { useAuth } from "@/context/auth-context";
import { useDemo } from "@/context/demo-context";
import { useLanguage } from "@/context/language-context";
import {
  DONOR_COOLDOWN_DAYS,
  getDonorDaysSinceLastDonation,
  getRemainingCooldownDays,
  isDonorInCooldown,
} from "@/lib/business-rules";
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
  const { t } = useLanguage();
  const {
    state,
    toggleHospitalBloodVerification,
    updateBloodRequestStatus,
    recordHospitalVerifiedDonation,
  } = useDemo();

  const req = state.bloodRequest;
  const isVerified = req.verificationStatus === "Hospital-verified";

  const eligibleDonors = state.bloodDonors.filter((d) => !isDonorInCooldown(d));
  const [selectedDonorId, setSelectedDonorId] = useState(
    eligibleDonors[0]?.id ?? state.bloodDonors[0]?.id ?? ""
  );

  const activeDonor =
    state.bloodDonors.find((d) => d.id === selectedDonorId) ??
    eligibleDonors[0] ??
    state.bloodDonors[0];

  const activeDonorInCooldown = activeDonor
    ? isDonorInCooldown(activeDonor)
    : false;
  const cooldownDonors = state.bloodDonors.filter((d) => isDonorInCooldown(d));

  return (
    <div className="space-y-6">
      <PageHeader
        badge={
          <StatusBadge tone="teal">
            {user?.hospitalName || "City General Teaching Hospital (Demo)"}
          </StatusBadge>
        }
        title={t(
          "Hospital Blood Verification & Donation Reporting",
          "হাসপাতাল রক্তের অনুরোধ যাচাই ও রক্তদান প্রতিবেদন"
        )}
        subtitle={t(
          "Verify caregiver emergency blood requests and report completed donations to update facility-verified donor history and trigger the 4-month (120-day) platform cooldown safeguard.",
          "রোগীর জরুরি রক্তের অনুরোধ যাচাই করুন এবং সম্পন্ন রক্তদান নথিভুক্ত করে ৪-মাসের (১২০ দিন) প্ল্যাটফর্ম সুরক্ষা বিরতি চালু করুন।"
        )}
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
                {isVerified
                  ? t("Hospital-verified", "হাসপাতাল যাচাইকৃত")
                  : t("Verification pending", "যাচাই অপেক্ষমাণ")}
              </StatusBadge>
              <StatusBadge tone="teal">
                {t("Status:", "অবস্থা:")} {req.status}
              </StatusBadge>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--color-heading)]">
              {req.unitsRequired} {t("unit(s) of", "ব্যাগ")} {req.bloodGroup} (
              {req.component})
            </h2>
            <p className="text-xs sm:text-sm text-[var(--color-body)]">
              {t("Facility:", "হাসপাতাল:")} <strong>{req.hospitalName}</strong>{" "}
              · {req.hospitalArea} · {t("Submitted", "জমা")}{" "}
              {formatDateTime(req.createdAt)}
            </p>
            {req.verifiedBy ? (
              <p className="text-xs text-[var(--status-success-fg)]">
                {t("Verified by", "যাচাইকারী:")} {req.verifiedBy}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <label htmlFor="hosp-status-sel" className="sr-only">
              {t("Request lifecycle status", "অনুরোধের অবস্থা")}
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
                  {t("Status:", "অবস্থা:")} {st}
                </option>
              ))}
            </select>
            <PrimaryButton size="sm" onClick={toggleHospitalBloodVerification}>
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              {isVerified
                ? t("Revert to Pending", "অপেক্ষমাণে ফিরিয়ে নিন")
                : t("Verify Request", "অনুরোধ যাচাই করুন")}
            </PrimaryButton>
          </div>
        </div>
      </section>

      {/* Panel 2: Facility-Reported Completed Donation & 4-Month (120-Day) Cooldown */}
      <section className="bg-[var(--surface-card)] rounded-[16px] border border-[var(--border-default)] p-6 space-y-5">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-[var(--color-heading)]">
            {t(
              "Report Completed Donation (Triggers 4-Month / 120-Day Cooldown)",
              "সম্পন্ন রক্তদান নথিভুক্ত করুন (৪-মাস / ১২০ দিনের সুরক্ষা বিরতি)"
            )}
          </h2>
          <p className="text-sm text-[var(--color-body)]">
            {t(
              "A donor's chat reply never marks a request fulfilled. Select the voluntary donor who completed screening and donation at your transfusion desk to mark the request Fulfilled and apply the 4-month (120-day) recovery cooldown.",
              "দাতার চ্যাট রিপ্লাই কখনো অনুরোধ সম্পন্ন বলে গণ্য হয় না। ট্রান্সফিউশন ডেস্কে স্ক্রিনিং ও রক্তদান সম্পন্ন করা দাতাকে নির্বাচন করে অনুরোধটি সম্পন্ন চিহ্নিত করুন এবং ৪-মাসের (১২০ দিন) সুরক্ষা বিরতি চালু করুন।"
            )}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end gap-3">
          <div className="flex-1 max-w-md">
            <label
              htmlFor="hosp-donor-select"
              className="block text-xs font-semibold text-[var(--color-heading)] mb-1.5"
            >
              {t(
                "Select registered voluntary donor",
                "নিবন্ধিত স্বেচ্ছাসেবী দাতা নির্বাচন করুন"
              )}
            </label>
            <select
              id="hosp-donor-select"
              value={activeDonor?.id ?? ""}
              onChange={(e) => setSelectedDonorId(e.target.value)}
              className="w-full h-10 px-3 rounded-[10px] border border-[var(--border-strong)] text-sm font-semibold"
            >
              {state.bloodDonors.map((d) => {
                const locked = isDonorInCooldown(d);
                const rem = getRemainingCooldownDays(d);
                const daysSince = getDonorDaysSinceLastDonation(d);
                return (
                  <option key={d.id} value={d.id}>
                    {d.displayName} ({d.bloodGroup})
                    {locked
                      ? ` — ${rem}d cooldown remaining`
                      : daysSince === null
                      ? " — No recent donation"
                      : ` — ${daysSince}d since last`}
                  </option>
                );
              })}
            </select>
          </div>

          <PrimaryButton
            disabled={!activeDonor || activeDonorInCooldown}
            onClick={() => {
              if (activeDonor) recordHospitalVerifiedDonation(activeDonor.id);
            }}
          >
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            {t(
              "Record Donation & Apply 120-Day Cooldown",
              "রক্তদান নথিভুক্ত ও ১২০-দিন বিরতি চালু"
            )}
          </PrimaryButton>
        </div>

        {/* Active Cooldown List */}
        <div className="pt-4 border-t border-[var(--border-default)] space-y-2.5">
          <h3 className="text-xs font-bold text-[var(--color-muted)] uppercase tracking-wider">
            {t(
              `Donors Currently in 4-Month (${DONOR_COOLDOWN_DAYS}-Day) Cooldown (${cooldownDonors.length})`,
              `বর্তমানে ৪-মাসের (${DONOR_COOLDOWN_DAYS} দিন) বিরতিতে থাকা দাতা (${cooldownDonors.length})`
            )}
          </h3>
          {cooldownDonors.length === 0 ? (
            <p className="text-xs text-[var(--color-muted)]">
              {t(
                "No donors are currently inside the 120-day recovery lock.",
                "বর্তমানে কোনো দাতা ১২০ দিনের সুরক্ষা বিরতিতে নেই।"
              )}
            </p>
          ) : (
            <div className="space-y-2">
              {cooldownDonors.map((d) => {
                const daysSince = getDonorDaysSinceLastDonation(d);
                const remaining = getRemainingCooldownDays(d);
                return (
                  <div
                    key={d.id}
                    className="rounded-[10px] bg-[var(--surface-elevated)] border border-[var(--border-default)] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <span className="font-bold text-[var(--color-heading)]">
                        {d.displayName} ({d.bloodGroup})
                      </span>
                      <span className="ml-2 text-[var(--color-muted)]">
                        · {daysSince}/{DONOR_COOLDOWN_DAYS}d ·{" "}
                        {d.lastVerifiedDonation?.facility ??
                          t("Facility record", "হাসপাতাল রেকর্ড")}
                      </span>
                    </div>
                    <StatusBadge tone="warning">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      {t(
                        `${remaining} days remaining`,
                        `${remaining} দিন বাকি`
                      )}
                      {d.cooldownUntil ? ` (${d.cooldownUntil})` : ""}
                    </StatusBadge>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <p className="text-xs text-[var(--color-muted)] flex items-start gap-2">
          <ShieldAlert
            className="w-4 h-4 shrink-0 mt-0.5 text-[var(--color-primary)]"
            aria-hidden="true"
          />
          <span>
            <strong>
              {t("Clinical qualification:", "ক্লিনিকাল সতর্কতা:")}
            </strong>{" "}
            {t(
              "The 4-month (120-day) cooldown is a proposed platform notification safeguard pending Bangladesh regulatory and facility policy validation. Ending cooldown never automatically establishes medical eligibility to donate.",
              "৪-মাসের (১২০ দিন) বিরতি একটি প্রস্তাবিত প্ল্যাটফর্ম সুরক্ষা নীতি। বিরতি শেষ হওয়া মানেই স্বয়ংক্রিয়ভাবে রক্তদানের চিকিৎসা যোগ্যতা প্রমাণিত হয় না — চূড়ান্ত সিদ্ধান্ত অনুমোদিত চিকিৎসকরাই নেবেন।"
            )}
          </span>
        </p>
      </section>
    </div>
  );
}
