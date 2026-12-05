"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import {
  PENDING_RX_STORAGE_KEY,
  PrescriptionScannerWorkspace,
  type ConfirmedPrescriptionItem,
} from "@/components/patient/prescription-scanner";
import { LinkButton, StatusBadge } from "@/components/ui/primitives";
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
    router.push("/app?rx=1");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-primary)]">
              {t(
                "ShebaSetu Pharma · Manuscript Assistance",
                "সেবাসেতু ফার্মা · প্রেসক্রিপশন পাঠ সহায়তা"
              )}
            </span>
            <StatusBadge tone="info">
              {t(
                "Simulated AI — Demo Data",
                "সিমুলেটেড AI — ডেমো ডেটা"
              )}
            </StatusBadge>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--color-heading)]">
            {t(
              "Prescription & Handwriting Image Detection",
              "প্রেসক্রিপশন ও হাতের লেখা শনাক্তকরণ"
            )}
          </h1>
          <p className="text-sm text-[var(--color-body)] max-w-3xl">
            {t(
              "Upload a photo of a doctor's handwritten prescription when the manuscript is hard to read. Candidate medicine names and dosage instructions are identified for your confirmation, while unclear text is flagged for pharmacist review.",
              "চিকিৎসকের হাতের লেখা বুঝতে অসুবিধা হলে প্রেসক্রিপশনের ছবি আপলোড করুন। স্পষ্ট ওষুধের নাম ও মাত্রা আলাদা করা হবে এবং অস্পষ্ট লেখা ফার্মাসিস্ট যাচাইয়ের জন্য চিহ্নিত থাকবে।"
            )}
          </p>
        </div>

        <LinkButton href="/app" variant="secondary" size="sm" className="shrink-0">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          {t("Back to Pharma Search", "ওষুধ অনুসন্ধানে ফিরুন")}
        </LinkButton>
      </div>

      <PrescriptionScannerWorkspace
        catalogue={state.catalogue}
        onApplyPrescription={handleApply}
      />
    </div>
  );
}
