"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  MessageSquareLock,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { StatusBadge } from "@/components/ui/primitives";
import { useDemo } from "@/context/demo-context";
import { useLanguage } from "@/context/language-context";
import {
  DONOR_COOLDOWN_DAYS,
  getDonorDaysSinceLastDonation,
  getRemainingCooldownDays,
  isDonorInCooldown,
} from "@/lib/business-rules";
import { cn } from "@/lib/utils";
import type { BloodDonor } from "@/types/shebasetu";

export function DonorSafetyTracker({
  myDonorProfile,
  onOpenConnect,
}: {
  myDonorProfile: BloodDonor | null;
  onOpenConnect: (donorId: string) => void;
}) {
  const {
    state,
    simulateDonorCooldownDays,
    updateDonorAvailability,
    donorRespondToRequest,
    pushToast,
  } = useDemo();
  const { t } = useLanguage();

  const defaultDonorId =
    myDonorProfile?.id ??
    state.bloodDonors.find((d) => d.id === "dnr-3")?.id ??
    state.bloodDonors[0]?.id ??
    "";

  const [inspectedDonorId, setInspectedDonorId] = useState(defaultDonorId);
  const [attemptState, setAttemptState] = useState<
    "idle" | "blocked" | "approved"
  >("idle");

  const donor =
    state.bloodDonors.find((d) => d.id === inspectedDonorId) ??
    myDonorProfile ??
    state.bloodDonors[0];

  if (!donor) return null;

  const daysElapsed = getDonorDaysSinceLastDonation(donor) ?? 130;
  const inCooldown = isDonorInCooldown(donor);
  const remainingDays = getRemainingCooldownDays(donor);

  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const ratio = Math.min(Math.max(daysElapsed / DONOR_COOLDOWN_DAYS, 0), 1);
  const dashOffset = circumference * (1 - ratio);

  const cleanName = donor.displayName.replace(
    " (Consenting Voluntary Donor)",
    ""
  );
  const historyRows = donor.donationHistory ?? [];

  const handleSliderChange = (nextDays: number) => {
    setAttemptState("idle");
    simulateDonorCooldownDays(donor.id, nextDays);
  };

  const handleAttemptAccept = () => {
    if (inCooldown) {
      setAttemptState("blocked");
      pushToast(
        `Blocked: ${cleanName} donated ${daysElapsed} days ago (${remainingDays} days remaining in 4-month safety window).`,
        "warning"
      );
      return;
    }
    setAttemptState("approved");
    donorRespondToRequest(donor.id, true);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
      {/* LEFT CARD: 160x160 Circular SVG 120-Day Cooldown Gauge */}
      <section className="lg:col-span-1 ss-glass-card rounded-[20px] p-6 flex flex-col items-center justify-center text-center space-y-4">
        <div className="relative w-44 h-44 flex items-center justify-center">
          <svg
            width="176"
            height="176"
            viewBox="0 0 120 120"
            aria-label={`Donor recovery gauge: ${daysElapsed} of ${DONOR_COOLDOWN_DAYS} days elapsed`}
            className="-rotate-90"
          >
            <circle
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke="var(--border-strong)"
              strokeWidth="10"
            />
            <circle
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke={
                inCooldown ? "#C81E3A" : "var(--status-success-fg)"
              }
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{ transition: "stroke-dashoffset 0.25s ease, stroke 0.25s ease" }}
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-extrabold text-[var(--color-heading)] tabular-nums">
              {daysElapsed} / {DONOR_COOLDOWN_DAYS}
            </span>
            <span className="text-xs font-medium text-[var(--color-muted)] mt-0.5">
              {t("Days Elapsed", "অতিবাহিত দিন")}
            </span>
          </div>
        </div>

        <StatusBadge tone={inCooldown ? "warning" : "success"}>
          {inCooldown
            ? t(
                `Cooldown Active: ${remainingDays} Days Remaining`,
                `বিরতি চলছে: আরও ${remainingDays} দিন বাকি`
              )
            : t(
                "4-Month Cooldown Complete — Safe to Donate",
                "৪-মাসের বিরতি পূর্ণ — রক্তদানে নিরাপদ"
              )}
        </StatusBadge>

        <p className="text-xs text-[var(--color-body)] leading-relaxed max-w-xs">
          {t("Safety rule: Minimum ", "নিরাপত্তা নীতি: পূর্ণ রক্তদানের মাঝে ন্যূনতম ")}
          <strong className="text-[var(--color-heading)]">
            {t("4 months (120 days)", "৪ মাস (১২০ দিন)")}
          </strong>
          {t(
            " between whole blood donations to protect donor health.",
            " বিরতি রক্তদাতার স্বাস্থ্য সুরক্ষায় বাধ্যতামূলক।"
          )}
        </p>
      </section>

      {/* RIGHT CARD: Interactive Days Simulator + Guardrail Check + History Log */}
      <section className="lg:col-span-2 ss-glass-card rounded-[20px] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-bold text-[var(--color-heading)]">
                {t("Donor Profile:", "রক্তদাতা প্রোফাইল:")} {cleanName} (
                {donor.bloodGroup})
              </h2>
              {myDonorProfile?.id === donor.id ? (
                <StatusBadge tone="teal">Your Profile</StatusBadge>
              ) : null}
            </div>
            <p className="text-xs text-[var(--color-muted)]">
              {donor.generalArea} ·{" "}
              {t("Verified Donations:", "যাচাইকৃত রক্তদান:")}{" "}
              <strong className="text-[var(--color-heading)] tabular-nums">
                {historyRows.filter((h) => h.verified).length}
              </strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="safety-donor-picker" className="sr-only">
              Inspect donor profile
            </label>
            <select
              id="safety-donor-picker"
              value={donor.id}
              onChange={(e) => {
                setInspectedDonorId(e.target.value);
                setAttemptState("idle");
              }}
              className="h-9 px-2.5 rounded-[10px] border border-[var(--border-strong)] text-xs font-semibold"
            >
              {state.bloodDonors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.displayName.replace(" (Consenting Voluntary Donor)", "")} (
                  {d.bloodGroup})
                </option>
              ))}
            </select>

            <label htmlFor="safety-avail-select" className="sr-only">
              Donor availability status
            </label>
            <select
              id="safety-avail-select"
              value={donor.availabilityStatus}
              onChange={(e) =>
                updateDonorAvailability(
                  donor.id,
                  e.target.value as BloodDonor["availabilityStatus"]
                )
              }
              className="h-9 px-2.5 rounded-[10px] border border-[var(--border-strong)] text-xs font-semibold"
            >
              <option value="Available for requests">
                Status: Available (After Cooldown)
              </option>
              <option value="Temporarily unavailable">
                Status: Temporarily Unavailable
              </option>
              <option value="Taking a break">Status: Taking a Break</option>
              <option value="Inactive">Status: Inactive</option>
            </select>
          </div>
        </div>

        {/* Interactive Cooldown Days Range Simulator */}
        <div className="ss-recessed rounded-[14px] p-4 space-y-3.5">
          <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
            <label
              htmlFor="ss-cooldown-slider"
              className="font-bold text-[var(--color-heading)]"
            >
              {t(
                "Simulate Days Since Last Donation:",
                "সর্বশেষ রক্তদানের পর অতিবাহিত দিন পরিবর্তন করে দেখুন:"
              )}
            </label>
            <span
              className={cn(
                "font-extrabold tabular-nums",
                inCooldown
                  ? "text-[#C81E3A] dark:text-[#FB7185]"
                  : "text-[var(--status-success-fg)]"
              )}
            >
              {daysElapsed} {t("days", "দিন")}
            </span>
          </div>

          <input
            id="ss-cooldown-slider"
            type="range"
            min={5}
            max={160}
            value={Math.min(daysElapsed, 160)}
            onChange={(e) => handleSliderChange(Number(e.target.value))}
            className="w-full accent-[#C81E3A] cursor-pointer"
          />

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={handleAttemptAccept}
              className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-[11px] text-xs font-bold text-white bg-[#C81E3A] hover:bg-[#A61730] transition-colors"
            >
              {inCooldown ? (
                <ShieldAlert className="w-4 h-4" aria-hidden="true" />
              ) : (
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              )}
              {t(
                "Attempt to Accept Urgent Donation Request",
                "জরুরি রক্তদানের অনুরোধ গ্রহণের চেষ্টা করুন"
              )}
            </button>

            <span className="text-[11px] text-[var(--color-muted)]">
              {t(
                "Live-synced with Blood Discovery donor protection state",
                "ব্লাড ডিসকভারি পেজের সাথে সরাসরি সংযুক্ত"
              )}
            </span>
          </div>

          {attemptState === "blocked" || inCooldown ? (
            <div
              role="status"
              className="rounded-[11px] border border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] p-3 text-xs text-[var(--status-danger-fg)] flex items-start gap-2"
            >
              <AlertTriangle
                className="w-4 h-4 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>
                <strong>Health Protection Active:</strong> Last donation was{" "}
                <strong>{daysElapsed} days ago</strong>. Donating within 4
                months (120 days) is unsafe for donor health. Requests remain
                paused for another <strong>{remainingDays} days</strong>.
              </span>
            </div>
          ) : (
            <div
              role="status"
              className="rounded-[11px] border border-[var(--status-success-border)] bg-[var(--status-success-bg)] p-3 text-xs text-[var(--status-success-fg)] flex flex-wrap items-center justify-between gap-2"
            >
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  <strong>Eligible ({daysElapsed}d ≥ 120d):</strong> Recovery
                  window complete. Final clinical screening is performed by
                  authorized transfusion staff.
                </span>
              </span>
              {attemptState === "approved" ? (
                <button
                  type="button"
                  onClick={() => onOpenConnect(donor.id)}
                  className="inline-flex items-center gap-1 font-bold underline"
                >
                  <MessageSquareLock className="w-3.5 h-3.5" aria-hidden="true" />
                  Open Private Connect →
                </button>
              ) : null}
            </div>
          )}
        </div>

        {/* Donation History Log */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">
            {t("Donation History Log", "রক্তদানের ইতিহাস")}
          </h3>

          {historyRows.length === 0 ? (
            <p className="ss-recessed rounded-[12px] px-4 py-3 text-xs text-[var(--color-muted)]">
              No recorded donations yet. Completed hospital donations are logged
              here automatically.
            </p>
          ) : (
            <ul className="space-y-2">
              {historyRows.map((entry) => (
                <li
                  key={entry.id}
                  className="ss-recessed rounded-[12px] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <span className="font-semibold text-[var(--color-heading)]">
                    <span className="tabular-nums">{entry.date}</span> —{" "}
                    <span className="font-normal text-[var(--color-body)]">
                      {entry.facility}
                    </span>
                  </span>

                  <StatusBadge tone={entry.verified ? "success" : "neutral"}>
                    {entry.verified ? "Facility Verified" : "Self-Reported"}
                  </StatusBadge>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
