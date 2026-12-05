"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import {
  PENDING_RX_STORAGE_KEY,
  PrescriptionScannerWorkspace,
  type ConfirmedPrescriptionItem,
} from "@/components/patient/prescription-scanner";
import { LinkButton, PageHeader, StatusBadge } from "@/components/ui/primitives";
import { useDemo } from "@/context/demo-context";
import { useLanguage } from "@/context/language-context";

export default function PatientRxScanPage() {
  const router = useRouter();
  const { state, pushToast } = useDemo();
  const { t } = useLanguage();

  const handleApply = (
    items: ConfirmedPrescriptionItem[],
    sourceTitle: string
  ) => {
    try {
      window.sessionStorage.setItem(
        PENDING_RX_STORAGE_KEY,
        JSON.stringify({ items, sourceTitle })
      );
    } catch {
      // Ignore storage errors
    }
    pushToast(
      `Loaded ${items.length} confirmed medicine(s) into nearby pharmacy search.`,
      "success"
    );
    router.push("/app/medicines?rx=1");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("Upload Prescription", "প্রেসক্রিপশন আপলোড করুন")}
        badge={
          <StatusBadge tone="info">
            {t("Simulated AI — Demo Data", "সিমুলেটেড AI — ডেমো ডেটা")}
          </StatusBadge>
        }
        subtitle={t(
          "Identify candidate medicines from a prescription photo; unclear lines stay flagged for review.",
          "প্রেসক্রিপশনের ছবি থেকে ওষুধের নাম শনাক্ত করুন; অস্পষ্ট লেখা যাচাইয়ের জন্য চিহ্নিত থাকবে।"
        )}
        actions={
          <LinkButton href="/app/medicines" variant="secondary" size="sm">
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            {t("Back to Medicines", "ওষুধ অনুসন্ধানে ফিরুন")}
          </LinkButton>
        }
      />

      <PrescriptionScannerWorkspace
        catalogue={state.catalogue}
        onApplyPrescription={handleApply}
      />
    </div>
  );
}
