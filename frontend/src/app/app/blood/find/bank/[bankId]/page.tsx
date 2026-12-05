"use client";

import React, { Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { Building2, Clock, MapPin, ShieldAlert } from "lucide-react";
import {
  BloodSubpageHeader,
  cleanFacilityName,
} from "@/components/blood/blood-subpage-header";
import {
  EmptyState,
  LinkButton,
  StatusBadge,
} from "@/components/ui/primitives";
import { useDemo } from "@/context/demo-context";
import { useLanguage } from "@/context/language-context";
import { formatDateTime } from "@/lib/utils";

function BloodBankDetailContent() {
  const params = useParams<{ bankId: string }>();
  const searchParams = useSearchParams();
  const { state } = useDemo();
  const { t } = useLanguage();

  const bank =
    state.bloodBankResponses.find((bb) => bb.id === params.bankId) ?? null;
  const backGroup = searchParams.get("group") || bank?.bloodGroup || "";
  const backHref = backGroup
    ? `/app/blood/find?group=${encodeURIComponent(backGroup)}&source=banks`
    : "/app/blood/find?source=banks";

  if (!bank) {
    return (
      <div className="max-w-3xl mx-auto space-y-6 fade-in">
        <BloodSubpageHeader
          eyebrowEn="ShebaSetu Blood · Blood Bank"
          eyebrowBn="সেবাসেতু ব্লাড · ব্লাড ব্যাংক"
          titleEn="Blood Bank Facility"
          titleBn="ব্লাড ব্যাংক কেন্দ্র"
          backHref={backHref}
          backLabelEn="Back to search results"
          backLabelBn="অনুসন্ধান তালিকায় ফিরুন"
        />
        <EmptyState
          title={t("Blood bank not found", "ব্লাড ব্যাংকের তথ্য পাওয়া যায়নি")}
          description={t(
            "Return to the blood bank list to view participating facilities.",
            "ব্লাড ব্যাংক তালিকায় ফিরে কেন্দ্র নির্বাচন করুন।"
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

  const name = cleanFacilityName(bank.facilityName);

  return (
    <div className="max-w-3xl mx-auto space-y-6 fade-in">
      <BloodSubpageHeader
        eyebrowEn="ShebaSetu Blood · Blood Bank Facility"
        eyebrowBn="সেবাসেতু ব্লাড · ব্লাড ব্যাংক কেন্দ্র"
        titleEn={name}
        titleBn={name}
        backHref={backHref}
        backLabelEn="Back to search results"
        backLabelBn="অনুসন্ধান তালিকায় ফিরুন"
      />

      <section className="ss-glass-card rounded-[18px] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[var(--border-default)]">
          <div className="flex items-center gap-3.5">
            <span className="w-14 h-14 rounded-[14px] bg-[#C81E3A] text-white flex items-center justify-center text-xl font-extrabold shrink-0">
              {bank.bloodGroup}
            </span>
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <StatusBadge tone="info">{bank.updateMethod}</StatusBadge>
                <span className="inline-flex items-center gap-1 text-xs text-[var(--color-muted)]">
                  <Building2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  {bank.component}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[var(--color-muted)] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{bank.area.replace(/\s*\(Illustrative\)/, "")}</span>
              </p>
            </div>
          </div>

          <div className="sm:text-right shrink-0">
            <p className="text-2xl font-extrabold text-[var(--color-heading)] tabular-nums">
              {bank.reportedUnits}{" "}
              {t(bank.reportedUnits === 1 ? "unit" : "units", "ব্যাগ")}
            </p>
            <p className="text-[11px] text-[var(--color-muted)]">
              {t("Preliminary reported stock", "প্রাথমিক রিপোর্টকৃত মজুত")}
            </p>
          </div>
        </div>

        <div className="ss-recessed rounded-[14px] p-4 space-y-2.5 text-xs sm:text-sm">
          <p className="flex items-start gap-2 text-[var(--color-body)] leading-relaxed">
            <ShieldAlert
              className="w-4 h-4 shrink-0 mt-0.5 text-[var(--color-primary)]"
              aria-hidden="true"
            />
            <span>{bank.screeningNotice}</span>
          </p>
          <p className="text-[11px] text-[var(--color-muted)] flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>
              {t("Last updated", "সর্বশেষ আপডেট")}:{" "}
              {formatDateTime(bank.lastUpdated)}
            </span>
          </p>
        </div>

        <div className="pt-2 border-t border-[var(--border-default)] flex flex-wrap items-center justify-end gap-3">
          <LinkButton
            href={`/app/blood/request?group=${encodeURIComponent(bank.bloodGroup)}`}
            variant="primary"
          >
            {t(
              "Coordinate Hospital Blood Request",
              "হাসপাতাল রক্তের অনুরোধ সমন্বয় করুন"
            )}
          </LinkButton>
        </div>
      </section>
    </div>
  );
}

export default function BloodBankDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-3xl mx-auto py-12 text-center text-sm text-[var(--color-muted)]">
          Loading blood bank details…
        </div>
      }
    >
      <BloodBankDetailContent />
    </Suspense>
  );
}
