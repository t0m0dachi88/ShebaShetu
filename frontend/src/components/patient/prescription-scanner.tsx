"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  RefreshCw,
  ScanLine,
  Upload,
  X,
} from "lucide-react";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import {
  PrimaryButton,
  SecondaryButton,
  StatusBadge,
} from "@/components/ui/primitives";
import { useLanguage } from "@/context/language-context";
import { cn } from "@/lib/utils";
import type { MedicineCatalogueItem } from "@/types/shebasetu";

export type ConfirmedPrescriptionItem = {
  medicineId: string;
  quantity: number;
};

export const PENDING_RX_STORAGE_KEY = "shebasetu_pending_rx_bundle";

type SamplePrescriptionTemplate = {
  id: string;
  tabLabel: string;
  title: string;
  doctorHeader: string;
  clinicSubheader: string;
  handwrittenLines: string[];
  candidates: {
    medicineId: string;
    extractedLine: string;
    dosageInstruction: string;
    confidenceLabel: string;
    defaultQty: number;
  }[];
  flaggedLine: {
    title: string;
    confidenceLabel: string;
    rawText: string;
    reason: string;
  };
};

export const SAMPLE_PRESCRIPTIONS: SamplePrescriptionTemplate[] = [
  {
    id: "rx-fever-gastric",
    tabLabel: "Sample 1: Fever & Gastric Rx",
    title: "Handwritten Fever & Gastric Prescription (Sample)",
    doctorHeader: "Dr. Mahmudur Rahman, MBBS, FCPS",
    clinicSubheader: "Dhaka Medical Consultation Center · Illustrative Sample",
    handwrittenLines: [
      "Tab. Napa 500mg — 1+0+1 (7 days)",
      "Cap. Seclo 20mg — 1+0+1 before meal",
      "Tab. Monas 10mg — 0+0+1 at night",
      "Syp. Az… [smudged cursive] — 2 tsp SOS",
    ],
    candidates: [
      {
        medicineId: "med-napa-500",
        extractedLine: "Tab. Napa 500mg",
        dosageInstruction: "1 tablet morning & night (7 days) · Read from slip",
        confidenceLabel: "High (98%)",
        defaultQty: 2,
      },
      {
        medicineId: "med-seclo-20",
        extractedLine: "Cap. Seclo 20mg",
        dosageInstruction: "1 capsule twice daily before meals · Read from slip",
        confidenceLabel: "High (95%)",
        defaultQty: 1,
      },
      {
        medicineId: "med-monas-10",
        extractedLine: "Tab. Monas 10mg",
        dosageInstruction: "1 tablet nightly · Read from slip",
        confidenceLabel: "High (93%)",
        defaultQty: 1,
      },
    ],
    flaggedLine: {
      title: "Unclear Syrup / Strength Entry",
      confidenceLabel: "Flagged (54%)",
      rawText: "Line 4: “Syp. Az… [smudged cursive] — 2 tsp SOS”",
      reason:
        "Handwriting partially illegible. Unclear text is flagged for pharmacist review rather than guessed.",
    },
  },
  {
    id: "rx-respiratory",
    tabLabel: "Sample 2: Outpatient & Hydration Rx",
    title: "Outpatient Recovery Slip (Sample)",
    doctorHeader: "Dr. Nusrat Sultana, MD (Medicine)",
    clinicSubheader: "Dhanmondi Care Outpatient Chamber · Illustrative Sample",
    handwrittenLines: [
      "ORSaline-N (Box of 20) — after loose motion",
      "Tab. Napa Extra — 1+0+1 after meal",
      "Cap. Sergel 20mg — 1+0+0 before breakfast",
      "Tab. [folded corner — strength cut off]",
    ],
    candidates: [
      {
        medicineId: "med-orsaline",
        extractedLine: "ORSaline-N (20 sachets)",
        dosageInstruction: "Dissolve 1 sachet in 500ml clean water as directed",
        confidenceLabel: "High (99%)",
        defaultQty: 1,
      },
      {
        medicineId: "med-napa-extra",
        extractedLine: "Tab. Napa Extra",
        dosageInstruction: "1 tablet morning & night after meals · Read from slip",
        confidenceLabel: "High (96%)",
        defaultQty: 2,
      },
      {
        medicineId: "med-sergel-20",
        extractedLine: "Cap. Sergel 20mg",
        dosageInstruction: "1 capsule before breakfast · Read from slip",
        confidenceLabel: "High (94%)",
        defaultQty: 1,
      },
    ],
    flaggedLine: {
      title: "Folded Margin Entry",
      confidenceLabel: "Flagged (49%)",
      rawText: "Line 4: “[folded corner — strength cut off]”",
      reason:
        "Show the full physical prescription to the pharmacist at collection for dispensing verification.",
    },
  },
];

export function PrescriptionScannerWorkspace({
  catalogue,
  onApplyPrescription,
  compact = false,
}: {
  catalogue: MedicineCatalogueItem[];
  onApplyPrescription: (
    items: ConfirmedPrescriptionItem[],
    sourceTitle: string
  ) => void;
  compact?: boolean;
}) {
  const { t } = useLanguage();

  const [activeTemplate, setActiveTemplate] =
    useState<SamplePrescriptionTemplate>(SAMPLE_PRESCRIPTIONS[0]);
  const [isScanning, setIsScanning] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [sourceLabel, setSourceLabel] = useState<string>(
    SAMPLE_PRESCRIPTIONS[0].title
  );
  const [uploadError, setUploadError] = useState("");
  const [selectedMap, setSelectedMap] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    for (const c of SAMPLE_PRESCRIPTIONS[0].candidates) {
      init[c.medicineId] = true;
    }
    return init;
  });
  const [qtyMap, setQtyMap] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    for (const c of SAMPLE_PRESCRIPTIONS[0].candidates) {
      init[c.medicineId] = c.defaultQty;
    }
    return init;
  });

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const applyTemplateDefaults = (
    tpl: SamplePrescriptionTemplate,
    label: string,
    localImageUrl: string | null
  ) => {
    setUploadError("");
    setActiveTemplate(tpl);
    setSourceLabel(label);
    if (previewUrl && previewUrl !== localImageUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(localImageUrl);

    const nextSelected: Record<string, boolean> = {};
    const nextQty: Record<string, number> = {};
    for (const c of tpl.candidates) {
      nextSelected[c.medicineId] = true;
      nextQty[c.medicineId] = c.defaultQty;
    }
    setSelectedMap(nextSelected);
    setQtyMap(nextQty);

    setIsScanning(true);
    window.setTimeout(() => {
      setIsScanning(false);
    }, 650);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setUploadError("Please choose a JPG, PNG, or WebP prescription photo.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Image must be 5 MB or smaller.");
      return;
    }
    const objUrl = URL.createObjectURL(file);
    applyTemplateDefaults(
      activeTemplate,
      `${file.name} (Local browser preview · simulated extraction)`,
      objUrl
    );
  };

  const triggerRescan = () => {
    setIsScanning(true);
    window.setTimeout(() => {
      setIsScanning(false);
    }, 650);
  };

  const confirmedItems: ConfirmedPrescriptionItem[] = activeTemplate.candidates
    .filter((c) => selectedMap[c.medicineId])
    .map((c) => ({
      medicineId: c.medicineId,
      quantity: qtyMap[c.medicineId] ?? c.defaultQty,
    }));

  return (
    <div
      className={cn(
        "grid grid-cols-1 lg:grid-cols-2 gap-5 items-start",
        compact && "gap-4"
      )}
    >
      {/* LEFT CARD: 1. Upload or Choose Sample Prescription + Handwritten Pad w/ Laser Scan Line */}
      <section className="ss-glass-card rounded-[18px] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <h3 className="text-sm sm:text-base font-bold text-[var(--color-heading)]">
            {t(
              "1. Upload or Choose Sample Prescription",
              "১. প্রেসক্রিপশনের ছবি আপলোড বা নমুনা নির্বাচন করুন"
            )}
          </h3>

          <label
            htmlFor="ss-rx-photo-input"
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-[10px] border border-[var(--color-primary)]/40 bg-[var(--surface-tinted)] text-xs font-semibold text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-white cursor-pointer transition-colors"
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t("Upload Photo", "ছবি আপলোড")}</span>
            <input
              id="ss-rx-photo-input"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileUpload}
              className="sr-only"
            />
          </label>
        </div>

        {uploadError ? (
          <p
            role="alert"
            className="text-xs font-semibold text-[var(--status-danger-fg)]"
          >
            {uploadError}
          </p>
        ) : null}

        {/* Sample Switcher Tabs */}
        <div
          role="tablist"
          aria-label="Sample prescriptions"
          className="flex flex-wrap gap-2"
        >
          {SAMPLE_PRESCRIPTIONS.map((tpl) => {
            const active = !previewUrl && activeTemplate.id === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => applyTemplateDefaults(tpl, tpl.title, null)}
                className={cn(
                  "px-3 py-1.5 rounded-[10px] text-xs font-semibold border transition-colors",
                  active
                    ? "bg-[var(--surface-tinted)] text-[var(--color-primary)] border-[var(--color-primary)]/45"
                    : "bg-[var(--surface-elevated)] text-[var(--color-body)] border-[var(--border-default)] hover:text-[var(--color-heading)]"
                )}
              >
                {tpl.tabLabel}
              </button>
            );
          })}
        </div>

        {/* Simulated Handwritten Prescription Pad OR Uploaded Local Photo with Animated Scan Beam */}
        <div className="relative overflow-hidden rounded-[14px] bg-[#FCFAF2] text-[#1C2A2E] border border-[#E5DEC9] p-5 shadow-inner min-h-[235px]">
          {/* Animated Horizontal Scan Beam */}
          <div
            aria-hidden="true"
            className="scan-line pointer-events-none absolute inset-x-0 h-[2px]"
            style={{
              background:
                "linear-gradient(90deg, transparent, #087F78, #2DD4BF, transparent)",
              boxShadow: "0 0 12px rgba(45, 212, 191, 0.75)",
            }}
          />

          {previewUrl ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E5DEC9]">
                <span className="text-xs font-bold text-[#10323B] flex items-center gap-1.5 truncate">
                  <Camera className="w-3.5 h-3.5 text-[#087F78] shrink-0" aria-hidden="true" />
                  {sourceLabel}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    applyTemplateDefaults(
                      activeTemplate,
                      activeTemplate.title,
                      null
                    )
                  }
                  className="text-[11px] font-semibold text-[#087F78] underline shrink-0"
                >
                  Use sample pad
                </button>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="Uploaded prescription preview"
                className="w-full max-h-52 object-contain rounded-lg border border-[#E5DEC9] bg-white"
              />
            </div>
          ) : (
            <div>
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#DED6BE]">
                <div>
                  <p className="text-sm font-bold text-[#0F2C33]">
                    {activeTemplate.doctorHeader}
                  </p>
                  <p className="text-[11px] text-[#087F78] font-medium">
                    {activeTemplate.clinicSubheader}
                  </p>
                </div>
                <span className="font-serif italic text-lg font-bold text-[#5A6B70]">
                  Rx
                </span>
              </div>

              <ul className="mt-4 space-y-3">
                {activeTemplate.handwrittenLines.map((line, idx) => {
                  const isUnclear = idx === activeTemplate.handwrittenLines.length - 1;
                  return (
                    <li
                      key={line}
                      className={cn(
                        "pb-2 border-b border-dashed border-[#DFD8C4] font-serif italic text-[15px] leading-snug",
                        isUnclear ? "text-[#8A5A12]" : "text-[#1D3136]"
                      )}
                    >
                      {line}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        <PrimaryButton
          onClick={triggerRescan}
          size="md"
          className="w-full"
        >
          <RefreshCw
            className={cn("w-4 h-4", isScanning && "animate-spin")}
            aria-hidden="true"
          />
          {isScanning
            ? t("Scanning manuscript lines…", "হাতের লেখা বিশ্লেষণ করা হচ্ছে…")
            : t(
                "Re-Scan Handwriting (Simulated AI)",
                "পুনরায় হাতের লেখা স্ক্যান করুন (ডেমো AI)"
              )}
        </PrimaryButton>

        <p className="text-[11px] text-[var(--color-muted)]">
          {t(
            "Photos stay 100% inside your browser and are never uploaded to an external server.",
            "আপলোড করা ছবি সম্পূর্ণ আপনার ব্রাউজারেই থাকে, কোনো সার্ভারে পাঠানো হয় না।"
          )}
        </p>
      </section>

      {/* RIGHT CARD: 2. Simulated AI Detected Medicines, Dosages & Safety Flag */}
      <section className="ss-glass-card rounded-[18px] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-bold text-[var(--color-heading)]">
            {t(
              "2. Detected Medicines & Instructions",
              "২. শনাক্তকৃত ওষুধ ও সেবনবিধি"
            )}
          </h3>
          <StatusBadge tone="success">
            {isScanning
              ? t("Scanning…", "স্ক্যান হচ্ছে…")
              : t("Simulated AI Extraction", "সিমুলেটেড AI ফলাফল")}
          </StatusBadge>
        </div>

        {isScanning ? (
          <div className="ss-recessed rounded-[14px] py-14 px-4 text-center space-y-3">
            <span className="w-11 h-11 mx-auto rounded-full bg-[var(--surface-tinted)] text-[var(--color-primary)] flex items-center justify-center animate-pulse">
              <ScanLine className="w-5 h-5" aria-hidden="true" />
            </span>
            <p className="text-sm font-bold text-[var(--color-heading)]">
              {t(
                "Matching legible lines against ShebaSetu catalogue…",
                "সেবাসেতু ক্যাটালগের সাথে ওষুধের নাম মেলানো হচ্ছে…"
              )}
            </p>
            <p className="text-xs text-[var(--color-muted)] max-w-sm mx-auto">
              {t(
                "Ambiguous or smudged handwriting is automatically isolated for pharmacist verification.",
                "অস্পষ্ট বা কাটাকাটি লেখা অনুমান না করে ফার্মাসিস্ট যাচাইয়ের জন্য আলাদা করা হচ্ছে।"
              )}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {activeTemplate.candidates.map((cand) => {
              const cat = catalogue.find((m) => m.id === cand.medicineId);
              if (!cat) return null;
              const checked = Boolean(selectedMap[cand.medicineId]);
              const qty = qtyMap[cand.medicineId] ?? cand.defaultQty;

              return (
                <div
                  key={cand.medicineId}
                  className={cn(
                    "ss-recessed rounded-[13px] p-3.5 transition-colors",
                    checked
                      ? "border-[var(--color-primary)]/50"
                      : "opacity-65"
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <label className="flex items-start gap-2.5 cursor-pointer flex-1 min-w-0">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          setSelectedMap((prev) => ({
                            ...prev,
                            [cand.medicineId]: e.target.checked,
                          }))
                        }
                        className="w-4 h-4 mt-1 accent-[var(--color-primary)] shrink-0"
                      />
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-[var(--color-heading)]">
                            {cat.name}
                          </span>
                          {cat.requiresPrescriptionReview ? (
                            <StatusBadge tone="warning">
                              Rx checked at pickup
                            </StatusBadge>
                          ) : null}
                        </div>
                        <p className="text-xs font-semibold text-[var(--color-primary)]">
                          {cat.genericName} · {cat.packLabel}
                        </p>
                        <p className="text-xs text-[var(--color-body)]">
                          {cand.dosageInstruction}
                        </p>
                      </div>
                    </label>

                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--status-success-bg)] text-[var(--status-success-fg)] border border-[var(--status-success-border)] shrink-0">
                      {cand.confidenceLabel}
                    </span>
                  </div>

                  {checked ? (
                    <div className="mt-3 pt-2.5 border-t border-[var(--border-default)] flex items-center justify-between gap-3">
                      <span className="text-[11px] text-[var(--color-muted)]">
                        Read as &ldquo;{cand.extractedLine}&rdquo;
                      </span>
                      <QuantityStepper
                        id={`rx-ws-qty-${cand.medicineId}`}
                        label="Packs"
                        value={qty}
                        min={1}
                        max={15}
                        onChange={(next) =>
                          setQtyMap((prev) => ({
                            ...prev,
                            [cand.medicineId]: next,
                          }))
                        }
                      />
                    </div>
                  ) : null}
                </div>
              );
            })}

            {/* Unclear / Smudged Flagged Item Card */}
            <div className="rounded-[13px] border border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] p-3.5 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-[var(--status-warning-fg)] flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  {activeTemplate.flaggedLine.title}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[var(--surface-card)] text-[var(--status-warning-fg)] border border-[var(--status-warning-border)]">
                  {activeTemplate.flaggedLine.confidenceLabel}
                </span>
              </div>
              <p className="text-xs font-semibold text-[var(--color-heading)]">
                Needs Pharmacist Check · {activeTemplate.flaggedLine.rawText}
              </p>
              <p className="text-xs text-[var(--color-body)]">
                {activeTemplate.flaggedLine.reason}
              </p>
            </div>

            {/* Safety Rule Callout */}
            <div className="rounded-[12px] border border-[var(--status-warning-border)]/70 bg-[var(--surface-elevated)] p-3 text-xs text-[var(--color-body)]">
              <strong className="text-[var(--status-warning-fg)]">
                {t("Safety Rule:", "নিরাপত্তা নীতি:")}{" "}
              </strong>
              {t(
                "Unclear handwriting is flagged for pharmacist review rather than guessed. Simulated demo output only — ShebaSetu never prescribes, diagnoses, or substitutes medicines.",
                "অস্পষ্ট হাতের লেখা অনুমান না করে ফার্মাসিস্টের যাচাইয়ের জন্য ফ্ল্যাগ করা হয়। সেবাসেতু কখনোই ওষুধ নির্ধারণ বা পরিবর্তন করে না।"
              )}
            </div>

            <PrimaryButton
              disabled={confirmedItems.length === 0}
              onClick={() => onApplyPrescription(confirmedItems, sourceLabel)}
              size="lg"
              className="w-full"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              {t(
                `Find & Reserve ${confirmedItems.length} Detected Medicine${
                  confirmedItems.length === 1 ? "" : "s"
                } Nearby`,
                `শনাক্তকৃত ${confirmedItems.length}টি ওষুধ নিকটস্থ ফার্মেসিতে খুঁজুন`
              )}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </PrimaryButton>
          </div>
        )}
      </section>
    </div>
  );
}

export function PrescriptionScannerModal({
  open,
  onClose,
  catalogue,
  onApplyPrescription,
}: {
  open: boolean;
  onClose: () => void;
  catalogue: MedicineCatalogueItem[];
  onApplyPrescription: (
    items: ConfirmedPrescriptionItem[],
    sourceTitle: string
  ) => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 sm:p-4 overscroll-contain"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="rx-scanner-modal-title"
        className="w-full sm:max-w-5xl max-h-[92vh] overflow-y-auto bg-[var(--surface-canvas)] rounded-t-[20px] sm:rounded-[20px] border border-[var(--border-strong)] shadow-[var(--shadow-md)]"
      >
        <div className="sticky top-0 z-10 px-5 sm:px-6 py-4 border-b border-[var(--border-default)] bg-[var(--surface-card)] flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2
                id="rx-scanner-modal-title"
                className="font-display text-xl font-semibold text-[var(--color-heading)]"
              >
                AI Prescription &amp; Handwriting Reader
              </h2>
              <StatusBadge tone="info">Simulated Demo Extraction</StatusBadge>
            </div>
            <p className="mt-0.5 text-xs text-[var(--color-muted)]">
              Upload a prescription slip or test sample handwriting extraction,
              confirm packs, and compare nearby pharmacies.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <SecondaryButton size="sm" onClick={onClose}>
              Close
            </SecondaryButton>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close prescription scanner"
              className="p-1.5 rounded-lg text-[var(--color-muted)] hover:text-[var(--color-heading)] hover:bg-[var(--surface-elevated)]"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-6">
          <PrescriptionScannerWorkspace
            catalogue={catalogue}
            compact
            onApplyPrescription={(items, sourceTitle) => {
              onApplyPrescription(items, sourceTitle);
              onClose();
            }}
          />
        </div>
      </div>
    </div>
  );
}
