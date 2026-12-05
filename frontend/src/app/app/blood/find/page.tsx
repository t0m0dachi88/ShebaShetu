"use client";

import React, { Suspense, useMemo } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Building2,
  ChevronRight,
  Droplets,
  Plus,
  UserCheck,
  X,
} from "lucide-react";
import {
  BLOOD_GROUPS,
  BloodSubpageHeader,
  cleanDonorName,
  cleanFacilityName,
} from "@/components/blood/blood-subpage-header";
import { EmptyState, LinkButton } from "@/components/ui/primitives";
import { useAuth } from "@/context/auth-context";
import { useDemo } from "@/context/demo-context";
import { useLanguage } from "@/context/language-context";
import { cn } from "@/lib/utils";
import type { BloodGroup } from "@/types/shebasetu";

type SourceKind = "donors" | "banks";

function parseBloodGroup(raw: string | null): BloodGroup | null {
  if (!raw) return null;
  const upper = raw.trim().toUpperCase() as BloodGroup;
  return BLOOD_GROUPS.includes(upper) ? upper : null;
}

function FindBloodContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { state } = useDemo();
  const { t } = useLanguage();

  const selectedGroup = parseBloodGroup(searchParams.get("group"));
  const source: SourceKind =
    searchParams.get("source") === "banks" ? "banks" : "donors";

  const updateSearch = (nextGroup: BloodGroup | null, nextSource: SourceKind) => {
    const params = new URLSearchParams();
    if (nextGroup) params.set("group", nextGroup);
    if (nextSource === "banks") params.set("source", "banks");
    const qs = params.toString();
    router.replace(qs ? `/app/blood/find?${qs}` : "/app/blood/find", {
      scroll: false,
    });
  };

  const matchingDonors = useMemo(() => {
    if (!selectedGroup) return [];
    return state.bloodDonors
      .filter((d) => d.bloodGroup === selectedGroup)
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [selectedGroup, state.bloodDonors]);

  const matchingBanks = useMemo(() => {
    if (!selectedGroup) return [];
    return state.bloodBankResponses.filter(
      (bb) => bb.bloodGroup === selectedGroup
    );
  }, [selectedGroup, state.bloodBankResponses]);

  return (
    <div className="max-w-3xl mx-auto space-y-6 fade-in">
      <BloodSubpageHeader
        eyebrowEn="ShebaSetu Blood · Discovery"
        eyebrowBn="সেবাসেতু ব্লাড · অনুসন্ধান"
        titleEn="Find Donors & Blood Banks"
        titleBn="রক্তদাতা ও ব্লাড ব্যাংক খুঁজুন"
        subtitleEn="Select a blood group to see matching names, then click any name to open its full details."
        subtitleBn="রক্তের গ্রুপ নির্বাচন করে নামগুলো দেখুন, এরপর যেকোনো নামে ক্লিক করে বিস্তারিত দেখুন।"
      />

      {/* Focused Blood Group & Source Selector */}
      <section className="ss-glass-card rounded-[18px] p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">
            {t("1. Select blood group", "১. রক্তের গ্রুপ নির্বাচন করুন")}
          </span>
          {selectedGroup ? (
            <button
              type="button"
              onClick={() => updateSearch(null, source)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-muted)] hover:text-[var(--color-heading)]"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              {t("Clear", "মুছুন")}
            </button>
          ) : null}
        </div>

        <div
          role="group"
          aria-label={t("Select blood group", "রক্তের গ্রুপ নির্বাচন")}
          className="grid grid-cols-4 sm:grid-cols-8 gap-2"
        >
          {BLOOD_GROUPS.map((bg) => {
            const active = selectedGroup === bg;
            return (
              <button
                key={bg}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  updateSearch(active ? null : bg, source)
                }
                className={cn(
                  "h-10 rounded-[10px] text-sm font-bold border transition-colors",
                  active
                    ? "bg-[#C81E3A] text-white border-[#C81E3A]"
                    : "bg-[var(--surface-elevated)] text-[var(--color-heading)] border-[var(--border-strong)] hover:border-[#C81E3A]/60"
                )}
              >
                {bg}
              </button>
            );
          })}
        </div>

        <div className="pt-2 border-t border-[var(--border-default)] flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">
            {t("2. Source", "২. উৎস")}
          </span>

          <div
            role="group"
            aria-label={t("Discovery source", "অনুসন্ধানের উৎস")}
            className="inline-flex rounded-[10px] ss-recessed p-1"
          >
            <button
              type="button"
              aria-pressed={source === "donors"}
              onClick={() => updateSearch(selectedGroup, "donors")}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-xs font-semibold transition-colors",
                source === "donors"
                  ? "bg-[var(--surface-card)] text-[var(--color-heading)] shadow-[var(--shadow-xs)]"
                  : "text-[var(--color-muted)] hover:text-[var(--color-heading)]"
              )}
            >
              <UserCheck
                className="w-3.5 h-3.5 text-[#FB7185]"
                aria-hidden="true"
              />
              {t("Voluntary Donors", "স্বেচ্ছাসেবী দাতা")}
            </button>
            <button
              type="button"
              aria-pressed={source === "banks"}
              onClick={() => updateSearch(selectedGroup, "banks")}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-xs font-semibold transition-colors",
                source === "banks"
                  ? "bg-[var(--surface-card)] text-[var(--color-heading)] shadow-[var(--shadow-xs)]"
                  : "text-[var(--color-muted)] hover:text-[var(--color-heading)]"
              )}
            >
              <Building2
                className="w-3.5 h-3.5 text-[var(--color-primary)]"
                aria-hidden="true"
              />
              {t("Blood Banks", "ব্লাড ব্যাংক")}
            </button>
          </div>
        </div>
      </section>

      {/* Search Results — Hidden Until Selected, Then Pure Names Only */}
      {!selectedGroup ? (
        <section className="ss-glass-card rounded-[18px] p-6 sm:p-8 text-center space-y-3">
          <div className="w-11 h-11 rounded-full bg-[#C81E3A]/12 border border-[#C81E3A]/30 text-[#FB7185] flex items-center justify-center mx-auto">
            <Droplets className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h2 className="text-base sm:text-lg font-bold text-[var(--color-heading)]">
              {t(
                "Select a blood group above to view names",
                "নামগুলো দেখতে উপরে একটি রক্তের গ্রুপ বেছে নিন"
              )}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--color-muted)]">
              {t(
                "Try O+, A+, B+, or AB+ to explore nearby voluntary donors and blood banks.",
                "নিকটস্থ দাতা ও ব্লাড ব্যাংক দেখতে O+, A+, B+ অথবা AB+ নির্বাচন করুন।"
              )}
            </p>
          </div>
        </section>
      ) : source === "donors" ? (
        matchingDonors.length === 0 ? (
          <EmptyState
            title={t(
              `No registered ${selectedGroup} donors listed yet`,
              `এখনও কোনো ${selectedGroup} দাতা তালিকাভুক্ত নেই`
            )}
            description={t(
              "Submit an urgent hospital request so newly available donors and blood banks can respond.",
              "জরুরি হাসপাতালের অনুরোধ জমা দিন যাতে সামঞ্জস্যপূর্ণ দাতা ও ব্লাড ব্যাংক সাড়া দিতে পারে।"
            )}
            action={
              <LinkButton
                href={`/app/blood/request?group=${encodeURIComponent(selectedGroup)}`}
                variant="primary"
                size="sm"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                {t(
                  `Submit ${selectedGroup} request`,
                  `${selectedGroup} রক্তের অনুরোধ করুন`
                )}
              </LinkButton>
            }
          />
        ) : (
          <ul
            aria-label={t(
              `Matching ${selectedGroup} voluntary donors`,
              `${selectedGroup} রক্তের স্বেচ্ছাসেবী দাতাদের তালিকা`
            )}
            className="ss-glass-card rounded-[18px] divide-y divide-[var(--border-default)] overflow-hidden"
          >
            {matchingDonors.map((donor) => {
              const isMe = user && donor.userId === user.id;
              return (
                <li key={donor.id}>
                  <Link
                    href={`/app/blood/find/donor/${donor.id}?group=${encodeURIComponent(
                      selectedGroup
                    )}`}
                    className="w-full min-h-14 px-5 py-4 flex items-center justify-between gap-3 hover:bg-[var(--surface-elevated)] transition-colors group"
                  >
                    <span className="text-sm sm:text-base font-semibold text-[var(--color-heading)] group-hover:text-[#FB7185] transition-colors truncate">
                      {cleanDonorName(donor.displayName)}
                      {isMe ? t(" (You)", " (আপনি)") : ""}
                    </span>
                    <ChevronRight
                      className="w-4 h-4 text-[var(--color-muted)] group-hover:text-[#FB7185] shrink-0 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        )
      ) : matchingBanks.length === 0 ? (
        <EmptyState
          title={t(
            `No ${selectedGroup} blood bank units reported right now`,
            `এই মুহূর্তে কোনো ব্লাড ব্যাংকে ${selectedGroup} ইউনিট রিপোর্ট করা নেই`
          )}
          description={t(
            "Check voluntary donors or submit an urgent hospital request for manual blood bank confirmation.",
            "স্বেচ্ছাসেবী দাতাদের তালিকা দেখুন অথবা ম্যানুয়াল ব্লাড ব্যাংক নিশ্চিতকরণের জন্য অনুরোধ জমা দিন।"
          )}
          action={
            <LinkButton
              href={`/app/blood/request?group=${encodeURIComponent(selectedGroup)}`}
              variant="primary"
              size="sm"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              {t(
                `Submit ${selectedGroup} request`,
                `${selectedGroup} রক্তের অনুরোধ করুন`
              )}
            </LinkButton>
          }
        />
      ) : (
        <ul
          aria-label={t(
            `Matching ${selectedGroup} blood banks`,
            `${selectedGroup} ব্লাড ব্যাংকের তালিকা`
          )}
          className="ss-glass-card rounded-[18px] divide-y divide-[var(--border-default)] overflow-hidden"
        >
          {matchingBanks.map((bb) => (
            <li key={bb.id}>
              <Link
                href={`/app/blood/find/bank/${bb.id}?group=${encodeURIComponent(
                  selectedGroup
                )}`}
                className="w-full min-h-14 px-5 py-4 flex items-center justify-between gap-3 hover:bg-[var(--surface-elevated)] transition-colors group"
              >
                <span className="text-sm sm:text-base font-semibold text-[var(--color-heading)] group-hover:text-[#FB7185] transition-colors truncate">
                  {cleanFacilityName(bb.facilityName)}
                </span>
                <ChevronRight
                  className="w-4 h-4 text-[var(--color-muted)] group-hover:text-[#FB7185] shrink-0 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function FindBloodPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-3xl mx-auto py-12 text-center text-sm text-[var(--color-muted)]">
          Loading Blood Search…
        </div>
      }
    >
      <FindBloodContent />
    </Suspense>
  );
}
