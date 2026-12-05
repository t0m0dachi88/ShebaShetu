"use client";

import React, { Suspense } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  Activity,
  CalendarClock,
  Clock,
  Lock,
  MapPin,
  MessageSquareLock,
  ShieldCheck,
} from "lucide-react";
import {
  BloodSubpageHeader,
  cleanDonorName,
} from "@/components/blood/blood-subpage-header";
import {
  EmptyState,
  LinkButton,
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
import { cn } from "@/lib/utils";

function DonorDetailContent() {
  const params = useParams<{ donorId: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const { state, selectActiveBloodDonor } = useDemo();
  const { t } = useLanguage();

  const donor = state.bloodDonors.find((d) => d.id === params.donorId) ?? null;
  const backGroup = searchParams.get("group") || donor?.bloodGroup || "";
  const backHref = backGroup
    ? `/app/blood/find?group=${encodeURIComponent(backGroup)}&source=donors`
    : "/app/blood/find";

  if (!donor) {
    return (
      <div className="max-w-3xl mx-auto space-y-6 fade-in">
        <BloodSubpageHeader
          eyebrowEn="ShebaSetu Blood · Donor Details"
          eyebrowBn="সেবাসেতু ব্লাড · দাতার তথ্য"
          titleEn="Donor Profile"
          titleBn="দাতা প্রোফাইল"
          backHref={backHref}
          backLabelEn="Back to search results"
          backLabelBn="অনুসন্ধান তালিকায় ফিরুন"
        />
        <EmptyState
          title={t("Donor record not found", "দাতার তথ্য পাওয়া যায়নি")}
          description={t(
            "Return to the donor search list to pick a voluntary donor.",
            "দাতা অনুসন্ধান তালিকায় ফিরে একজন দাতা নির্বাচন করুন।"
          )}
          action={
            <LinkButton href={backHref} variant="primary" size="sm">
              {t("Back to search results", "তালিকায় ফিরুন")}
            </LinkButton>
          }
        />
      </div>
    );
  }

  const inCooldown = isDonorInCooldown(donor);
  const daysSince = getDonorDaysSinceLastDonation(donor);
  const remainingDays = getRemainingCooldownDays(donor);
  const isAvailable =
    donor.availabilityStatus === "Available for requests" && !inCooldown;
  const isMe = Boolean(user && donor.userId === user.id);
  const name = cleanDonorName(donor.displayName);

  return (
    <div className="max-w-3xl mx-auto space-y-6 fade-in">
      <BloodSubpageHeader
        eyebrowEn="ShebaSetu Blood · Voluntary Donor"
        eyebrowBn="সেবাসেতু ব্লাড · স্বেচ্ছাসেবী দাতা"
        titleEn={name}
        titleBn={name}
        backHref={backHref}
        backLabelEn="Back to search results"
        backLabelBn="অনুসন্ধান তালিকায় ফিরুন"
      />

      <section className="ss-glass-card rounded-[18px] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[var(--border-default)]">
          <div className="flex items-center gap-3.5">
            <span
              className={cn(
                "w-14 h-14 rounded-[14px] flex items-center justify-center text-xl font-extrabold shrink-0",
                inCooldown
                  ? "bg-[var(--status-warning-bg)] text-[var(--status-warning-fg)] border border-[var(--status-warning-border)]"
                  : "bg-[#C81E3A] text-white"
              )}
            >
              {donor.bloodGroup}
            </span>
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <StatusBadge
                  tone={
                    donor.verificationSource === "Facility-verified"
                      ? "teal"
                      : "neutral"
                  }
                >
                  {donor.verificationSource}
                </StatusBadge>
                {isMe ? (
                  <StatusBadge tone="info">
                    {t("Your Profile", "আপনার প্রোফাইল")}
                  </StatusBadge>
                ) : null}
              </div>
              <p className="text-xs sm:text-sm text-[var(--color-muted)] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {donor.generalArea} (~{donor.distanceKm} km)
                </span>
              </p>
            </div>
          </div>

          {inCooldown ? (
            <StatusBadge tone="warning">
              {t(
                `Recovery lock · ${remainingDays}d left`,
                `সুরক্ষা লক · ${remainingDays} দিন বাকি`
              )}
            </StatusBadge>
          ) : isAvailable ? (
            <StatusBadge
              tone="success"
              icon={<ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
            >
              {t("Available for requests", "অনুরোধের জন্য প্রস্তুত")}
            </StatusBadge>
          ) : (
            <StatusBadge tone="neutral">{donor.availabilityStatus}</StatusBadge>
          )}
        </div>

        {/* Recovery & Privacy Details */}
        <div className="ss-recessed rounded-[14px] p-4 space-y-3 text-xs sm:text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-[var(--color-heading)] flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#FB7185] shrink-0" aria-hidden="true" />
              {t("4-Month (120-Day) Recovery Status", "৪-মাসের (১২০ দিন) সুস্থতা অবস্থা")}
            </span>
            <span className="font-bold text-[var(--color-heading)] tabular-nums">
              {daysSince === null
                ? t("No recent donation", "সাম্প্রতিক রক্তদান নেই")
                : `${daysSince} / ${DONOR_COOLDOWN_DAYS} ${t("days elapsed", "দিন অতিবাহিত")}`}
            </span>
          </div>

          <p className="text-xs text-[var(--color-muted)] flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
            <span>
              {t(
                `Phone (${donor.maskedPhone}) and exact address remain hidden unless both sides explicitly consent in Private Connect.`,
                `উভয় পক্ষের সম্মতি ছাড়া ফোন নম্বর (${donor.maskedPhone}) এবং সঠিক ঠিকানা গোপন থাকে।`
              )}
            </span>
          </p>
        </div>

        {/* Recorded Donation History */}
        <div className="space-y-2.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)] flex items-center gap-1.5">
            <CalendarClock className="w-3.5 h-3.5 text-[var(--color-primary)]" aria-hidden="true" />
            {t("Recorded Donation History", "রক্তদানের ইতিহাস")}
          </h2>

          {donor.donationHistory && donor.donationHistory.length > 0 ? (
            <ul className="space-y-2">
              {donor.donationHistory.map((entry) => (
                <li
                  key={entry.id}
                  className="flex flex-wrap items-center justify-between gap-2 text-xs rounded-[12px] bg-[var(--surface-elevated)] border border-[var(--border-default)] px-3.5 py-2.5"
                >
                  <div>
                    <span className="font-semibold text-[var(--color-heading)]">
                      {entry.facility}
                    </span>
                    <span className="text-[var(--color-muted)] ml-2 tabular-nums whitespace-nowrap">
                      {entry.date}
                    </span>
                  </div>
                  <StatusBadge tone={entry.verified ? "success" : "neutral"}>
                    {entry.verified
                      ? t("Facility-verified", "হাসপাতাল যাচাইকৃত")
                      : t("Self-reported", "স্ব-ঘোষিত")}
                  </StatusBadge>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-[var(--color-muted)]">
              {t("No prior donations recorded.", "পূর্ববর্তী কোনো রক্তদান নিবন্ধিত নেই।")}
            </p>
          )}
        </div>

        {/* Primary Action */}
        <div className="pt-2 border-t border-[var(--border-default)] flex flex-wrap items-center justify-end gap-3">
          {isMe ? (
            <LinkButton href="/app/blood/safety?view=donor" variant="primary">
              {t("Manage My Donor Profile", "দাতা প্রোফাইল পরিচালনা")}
            </LinkButton>
          ) : isAvailable ? (
            <PrimaryButton
              onClick={() => {
                selectActiveBloodDonor(donor.id);
                router.push(`/app/blood/chat?donor=${encodeURIComponent(donor.id)}`);
              }}
            >
              <MessageSquareLock className="w-4 h-4" aria-hidden="true" />
              {t("Open Private Chat", "প্রাইভেট চ্যাট খুলুন")}
            </PrimaryButton>
          ) : (
            <LinkButton
              href={`/app/blood/safety?view=tracker&donor=${encodeURIComponent(donor.id)}`}
              variant="secondary"
            >
              <Activity className="w-4 h-4" aria-hidden="true" />
              {t(
                "Inspect 120-Day Recovery Guard",
                "১২০-দিনের সুরক্ষা ট্র্যাকার দেখুন"
              )}
            </LinkButton>
          )}
        </div>
      </section>
    </div>
  );
}

export default function DonorDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-3xl mx-auto py-12 text-center text-sm text-[var(--color-muted)]">
          Loading donor profile…
        </div>
      }
    >
      <DonorDetailContent />
    </Suspense>
  );
}
