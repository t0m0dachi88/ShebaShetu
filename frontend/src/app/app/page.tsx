"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  FileScan,
  FileText,
  LayoutGrid,
  ListFilter,
  MapPin,
  Search,
  Send,
  ShieldCheck,
  Split,
  Wallet,
  X,
} from "lucide-react";
import {
  PENDING_RX_STORAGE_KEY,
  PrescriptionScannerModal,
  type ConfirmedPrescriptionItem,
} from "@/components/patient/prescription-scanner";
import { Modal } from "@/components/ui/modal";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import {
  EmptyState,
  LinkButton,
  PrimaryButton,
  SecondaryButton,
  StatusBadge,
  TextButton,
} from "@/components/ui/primitives";
import { useAuth } from "@/context/auth-context";
import { useDemo } from "@/context/demo-context";
import { useLanguage } from "@/context/language-context";
import { cn, formatBDT, formatDateTime } from "@/lib/utils";
import type { MedicineCatalogueItem, Pharmacy } from "@/types/shebasetu";

const AREAS = [
  "Dhanmondi, Dhaka",
  "Kalabagan, Dhaka",
  "Mohammadpur, Dhaka",
  "Uttara, Dhaka",
];

type Availability =
  | {
      kind: "in_stock";
      qty: number;
      price: number;
      low: boolean;
      updatedAt: string;
    }
  | { kind: "manual_confirmed"; qty: number; price: number; by?: string }
  | { kind: "manual_pending" }
  | { kind: "manual_unavailable" }
  | { kind: "ask_needed"; digital: boolean };

type PharmacyRow = {
  pharmacy: Pharmacy;
  avail: Availability;
  sortPrice: number;
};

type StockSourceFilter = "all" | "digital" | "manual";

const cleanArea = (area: string) => area.replace(/\s*\(Illustrative\)/, "");

function compactPackSize(packLabel: string): string {
  const countMatch = packLabel.match(/(\d+)\s*(tablets?|capsules?|sachets?)/i);
  if (countMatch) return `${countMatch[1]}s`;
  const mlMatch = packLabel.match(/(\d+\s*ml)/i);
  if (mlMatch) return mlMatch[1].replace(/\s+/g, "");
  return packLabel;
}

function AvailabilityLine({ avail }: { avail: Availability }) {
  let tone: "success" | "warning" | "danger" | "neutral" = "neutral";
  let text = "";
  let sub = "";

  switch (avail.kind) {
    case "in_stock":
      tone = avail.low ? "warning" : "success";
      text = avail.low ? `Only ${avail.qty} left` : `${avail.qty} packs in stock`;
      sub = `Digital stock · updated ${formatDateTime(avail.updatedAt)}`;
      break;
    case "manual_confirmed":
      tone = "success";
      text = `${avail.qty} packs available`;
      sub = `Confirmed by staff${avail.by ? ` (${avail.by})` : ""} · not held yet`;
      break;
    case "manual_pending":
      tone = "warning";
      text = "Checking shelf…";
      sub = "Waiting for pharmacy confirmation";
      break;
    case "manual_unavailable":
      tone = "danger";
      text = "Out of stock";
      sub = "Pharmacy checked and has none right now";
      break;
    case "ask_needed":
      text = avail.digital
        ? "Not in stock right now"
        : "Stock confirmation required";
      sub = avail.digital
        ? "Ask whether new stock has arrived"
        : "Onboarding pharmacy — checks physical shelf on request";
      break;
  }

  const color = {
    success: "var(--status-success-fg)",
    warning: "var(--status-warning-fg)",
    danger: "var(--status-danger-fg)",
    neutral: "var(--color-muted)",
  }[tone];

  return (
    <div className="mt-1.5">
      <p
        className="flex items-center gap-1.5 text-sm font-semibold"
        style={{ color }}
      >
        <span
          className="w-2 h-2 rounded-full shrink-0"
          style={{ backgroundColor: color }}
          aria-hidden="true"
        />
        {text}
      </p>
      <p className="mt-0.5 text-xs text-[var(--color-muted)]">{sub}</p>
    </div>
  );
}

function resolveAvailabilityFor(
  pharmacy: Pharmacy,
  medicine: MedicineCatalogueItem,
  inventory: ReturnType<typeof useDemo>["state"]["inventory"],
  manualRequests: ReturnType<typeof useDemo>["state"]["manualRequests"]
): Availability {
  const inv = inventory.find(
    (i) => i.pharmacyId === pharmacy.id && i.medicineId === medicine.id
  );
  const manual = manualRequests.find(
    (r) => r.pharmacyId === pharmacy.id && r.medicineId === medicine.id
  );

  if (pharmacy.inventoryMode === "digital" && inv && inv.availableStock > 0) {
    return {
      kind: "in_stock",
      qty: inv.availableStock,
      price: inv.price,
      low: inv.availableStock <= inv.lowStockThreshold,
      updatedAt: inv.lastUpdatedAt,
    };
  }
  if (manual?.status === "available_confirmed") {
    return {
      kind: "manual_confirmed",
      qty: manual.confirmedAvailableQty ?? 1,
      price: manual.confirmedUnitPrice ?? medicine.indicativePriceBDT,
      by: manual.confirmedByStaff,
    };
  }
  if (manual?.status === "pending") {
    return { kind: "manual_pending" };
  }
  if (manual?.status === "unavailable") {
    return { kind: "manual_unavailable" };
  }
  return {
    kind: "ask_needed",
    digital: pharmacy.inventoryMode === "digital",
  };
}

function PatientMedicinesInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { state, requestReservation, submitManualCheck, pushToast } = useDemo();
  const { t } = useLanguage();

  const [area, setArea] = useState(user?.area || AREAS[0]);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState("med-napa-500");
  const [sortBy, setSortBy] = useState<"distance" | "price">("distance");
  const [stockSource, setStockSource] = useState<StockSourceFilter>("all");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [viewMode, setViewMode] = useState<"cards" | "compare">("cards");

  /* Prescription Scan & Multi-Medicine Fulfillment Mode */
  const [scannerOpen, setScannerOpen] = useState(false);
  const [rxBundle, setRxBundle] = useState<{
    sourceTitle: string;
    items: ConfirmedPrescriptionItem[];
  } | null>(null);

  /* Single-Medicine Reserve Modal (holds explicit medicine + pharmacy row) */
  const [reserveTarget, setReserveTarget] = useState<{
    medicine: MedicineCatalogueItem;
    row: PharmacyRow;
  } | null>(null);
  const [reserveQty, setReserveQty] = useState(1);
  const [reservedId, setReservedId] = useState<string | null>(null);

  /* Ask-for-stock Modal */
  const [askTarget, setAskTarget] = useState<{
    medicine: MedicineCatalogueItem;
    pharmacy: Pharmacy;
  } | null>(null);
  const [askQty, setAskQty] = useState(1);
  const [askSentId, setAskSentId] = useState<string | null>(null);

  /* Hydrate query params from Home Hub or AI Rx Scan handoff */
  useEffect(() => {
    const qParam = searchParams.get("q");
    const areaParam = searchParams.get("area");
    const sortParam = searchParams.get("sort");
    const sourceParam = searchParams.get("source");
    const rxParam = searchParams.get("rx");

    if (qParam) {
      setQuery(qParam);
      const found = state.catalogue.find(
        (m) => m.name.toLowerCase() === qParam.toLowerCase()
      );
      if (found) setSelectedId(found.id);
    }
    if (areaParam && AREAS.includes(areaParam)) {
      setArea(areaParam);
    }
    if (sortParam === "price" || sortParam === "distance") {
      setSortBy(sortParam);
    }
    if (
      sourceParam === "digital" ||
      sourceParam === "manual" ||
      sourceParam === "all"
    ) {
      setStockSource(sourceParam);
    }
    if (rxParam === "1") {
      try {
        const raw = window.sessionStorage.getItem(PENDING_RX_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as {
            sourceTitle: string;
            items: ConfirmedPrescriptionItem[];
          };
          if (parsed && Array.isArray(parsed.items) && parsed.items.length > 0) {
            setRxBundle(parsed);
          }
          window.sessionStorage.removeItem(PENDING_RX_STORAGE_KEY);
        }
      } catch {
        // Ignore storage parse issues
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return state.catalogue;
    return state.catalogue.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.genericName.toLowerCase().includes(q) ||
        m.strength.toLowerCase().includes(q) ||
        m.searchKeywords.some((kw) => kw.includes(q))
    );
  }, [query, state.catalogue]);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || results.length > 0) return [];
    const prefix = q.slice(0, 3);
    return state.catalogue.filter(
      (m) =>
        m.name.toLowerCase().startsWith(prefix) ||
        m.genericName.toLowerCase().startsWith(prefix) ||
        m.searchKeywords.some((kw) => kw.startsWith(prefix))
    );
  }, [query, results.length, state.catalogue]);

  const medicine: MedicineCatalogueItem | null =
    results.find((m) => m.id === selectedId) ?? results[0] ?? null;

  const buildSortedRowsForMedicine = useMemo(
    () => (med: MedicineCatalogueItem): PharmacyRow[] => {
      const list = state.pharmacies.map((pharmacy): PharmacyRow => {
        const avail = resolveAvailabilityFor(
          pharmacy,
          med,
          state.inventory,
          state.manualRequests
        );
        const sortPrice =
          avail.kind === "in_stock" || avail.kind === "manual_confirmed"
            ? avail.price
            : Number.POSITIVE_INFINITY;
        return { pharmacy, avail, sortPrice };
      });

      return list
        .filter((r) => {
          if (stockSource === "digital" && r.avail.kind !== "in_stock") {
            return false;
          }
          if (
            stockSource === "manual" &&
            r.avail.kind !== "manual_confirmed"
          ) {
            return false;
          }
          if (
            onlyAvailable &&
            r.avail.kind !== "in_stock" &&
            r.avail.kind !== "manual_confirmed"
          ) {
            return false;
          }
          return true;
        })
        .sort((a, b) => {
          const aReady =
            a.avail.kind === "in_stock" || a.avail.kind === "manual_confirmed"
              ? 0
              : 1;
          const bReady =
            b.avail.kind === "in_stock" || b.avail.kind === "manual_confirmed"
              ? 0
              : 1;
          if (aReady !== bReady) return aReady - bReady;
          return sortBy === "price" && a.sortPrice !== b.sortPrice
            ? a.sortPrice - b.sortPrice
            : a.pharmacy.distanceKm - b.pharmacy.distanceKm;
        });
    },
    [
      state.pharmacies,
      state.inventory,
      state.manualRequests,
      stockSource,
      onlyAvailable,
      sortBy,
    ]
  );

  const rows: PharmacyRow[] = useMemo(
    () => (medicine ? buildSortedRowsForMedicine(medicine) : []),
    [medicine, buildSortedRowsForMedicine]
  );

  /* 3-Column Quick Stock Cards (Best nearby pharmacy offer per matching medicine) */
  const quickMedicineCards = useMemo(() => {
    return results
      .map((med) => {
        const medRows = buildSortedRowsForMedicine(med);
        const topRow = medRows[0] ?? null;
        return { med, topRow, totalPharmacies: state.pharmacies.length };
      })
      .filter((entry) => entry.topRow !== null);
  }, [results, buildSortedRowsForMedicine, state.pharmacies.length]);

  /* Multi-Medicine Prescription Pharmacy Matches */
  const rxPharmacyMatches = useMemo(() => {
    if (!rxBundle) return [];
    return state.pharmacies
      .map((pharmacy) => {
        const matchedItems = rxBundle.items.map((item) => {
          const cat = state.catalogue.find((c) => c.id === item.medicineId);
          const inv = state.inventory.find(
            (i) =>
              i.pharmacyId === pharmacy.id && i.medicineId === item.medicineId
          );
          const inStock = Boolean(
            pharmacy.inventoryMode === "digital" &&
              inv &&
              inv.availableStock >= item.quantity
          );
          return {
            medicineId: item.medicineId,
            name: cat?.name ?? item.medicineId,
            quantity: item.quantity,
            inStock,
            unitPrice: inv?.price ?? cat?.indicativePriceBDT ?? 0,
          };
        });
        const matchedCount = matchedItems.filter((x) => x.inStock).length;
        const estimatedTotal = matchedItems
          .filter((x) => x.inStock)
          .reduce((sum, x) => sum + x.unitPrice * x.quantity, 0);
        return {
          pharmacy,
          matchedItems,
          matchedCount,
          totalCount: rxBundle.items.length,
          estimatedTotal,
        };
      })
      .sort((a, b) => {
        if (b.matchedCount !== a.matchedCount) {
          return b.matchedCount - a.matchedCount;
        }
        return a.pharmacy.distanceKm - b.pharmacy.distanceKm;
      });
  }, [rxBundle, state.pharmacies, state.inventory, state.catalogue]);

  const handleReserveRxAtPharmacy = (
    pharmacyId: string,
    items: {
      medicineId: string;
      quantity: number;
      unitPrice: number;
      inStock: boolean;
    }[]
  ) => {
    let anyOk = false;
    for (const item of items) {
      if (!item.inStock) continue;
      const res = requestReservation({
        customerName: user?.name,
        pharmacyId,
        medicineId: item.medicineId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        availabilitySource: "digital",
      });
      if (res.ok) anyOk = true;
    }
    if (anyOk) {
      setRxBundle(null);
      router.push("/app/reservations");
    }
  };

  const trimmedQuery = query.trim();
  const smartRequestSubject =
    trimmedQuery || t("your medicine", "আপনার কাঙ্ক্ষিত ওষুধ");

  const showProminentSmartRequest =
    !rxBundle &&
    (stockSource === "manual" ||
      results.length === 0 ||
      quickMedicineCards.length === 0 ||
      (trimmedQuery.length > 0 &&
        (quickMedicineCards.length <= 2 ||
          quickMedicineCards.some(
            (c) =>
              c.topRow.avail.kind !== "in_stock" &&
              c.topRow.avail.kind !== "manual_confirmed"
          ))));

  const handleSmartRequestBroadcast = () => {
    const onboardingPharmacies = state.pharmacies.filter(
      (p) => p.inventoryMode === "manual_transition"
    );
    const matchedMed = trimmedQuery
      ? results[0] ?? null
      : null;

    if (!matchedMed) {
      pushToast(
        `SmartRequest broadcast to ${Math.max(
          1,
          onboardingPharmacies.length
        )} nearby onboarding pharmacy counter(s) in ${area} for “${smartRequestSubject}”.`,
        "info"
      );
      return;
    }

    let sentCount = 0;
    for (const pharma of onboardingPharmacies) {
      const res = submitManualCheck({
        customerName: user?.name,
        pharmacyId: pharma.id,
        medicineId: matchedMed.id,
        requestedQuantity: 1,
        requestType: "smart_request",
      });
      if (res.ok) sentCount += 1;
    }
    if (sentCount === 0) {
      pushToast(
        `SmartRequest already active for ${matchedMed.name} across nearby onboarding pharmacies.`,
        "info"
      );
    }
  };

  const reserveAvail =
    reserveTarget &&
    (reserveTarget.row.avail.kind === "in_stock" ||
      reserveTarget.row.avail.kind === "manual_confirmed")
      ? reserveTarget.row.avail
      : null;

  return (
    <div className="space-y-6">
      {/* Page Header Row */}
      <div
        id="medicine-search-workspace"
        className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 scroll-mt-24"
      >
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-primary)]">
            {t(
              "ShebaSetu Pharma · Customer Experience",
              "সেবাসেতু ফার্মা · গ্রাহক অভিজ্ঞতা"
            )}
          </p>
          <h1 className="font-display mt-1 text-2xl sm:text-3xl font-semibold text-[var(--color-heading)]">
            {t(
              "Smart Medicine Search & Nearby Pharmacies",
              "স্মার্ট ওষুধ অনুসন্ধান ও নিকটস্থ ফার্মেসি"
            )}
          </h1>
          <p className="mt-1 text-sm text-[var(--color-body)]">
            {t(
              "Compare exact strength & pack size across nearby pharmacies. Reserve online and pay directly at collection.",
              "নিকটস্থ ফার্মেসিতে সঠিক মাত্রা ও প্যাক তুলনা করুন। অনলাইনে রিজার্ভ করে সরাসরি কাউন্টারে পরিশোধ করুন।"
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <LinkButton
            href="/app/rx-scan"
            variant="secondary"
            size="sm"
            className="border-[var(--color-primary)]/40 text-[var(--color-primary)]"
          >
            <FileScan className="w-4 h-4" aria-hidden="true" />
            {t("Upload Prescription", "প্রেসক্রিপশন আপলোড")}
          </LinkButton>
        </div>
      </div>

      {/* Unified Elevated Filter Bar */}
      <section className="ss-glass-card rounded-[18px] p-3.5 sm:p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          {/* Search Input */}
          <div className="md:col-span-5 relative">
            <label htmlFor="patient-med-search" className="sr-only">
              Search medicines by brand or generic name
            </label>
            <Search
              className="w-4 h-4 text-[var(--color-primary)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="patient-med-search"
              type="search"
              autoComplete="off"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (rxBundle) setRxBundle(null);
              }}
              placeholder={t(
                "Search brand or generic (e.g. Napa, Seclo, Omeprazole)…",
                "ব্র্যান্ড বা জেনেরিক নাম লিখুন (যেমন Napa, Seclo)…"
              )}
              className="w-full h-11 pl-10 pr-9 rounded-[12px] border border-[var(--border-strong)] text-sm"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[var(--color-muted)] hover:text-[var(--color-heading)]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          {/* Area Selector */}
          <div className="md:col-span-3 relative">
            <label htmlFor="patient-area" className="sr-only">
              Collection area
            </label>
            <MapPin
              className="w-4 h-4 text-[var(--color-primary)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <select
              id="patient-area"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="w-full h-11 pl-9 pr-3 rounded-[12px] border border-[var(--border-strong)] text-xs font-semibold"
            >
              {AREAS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Select */}
          <div className="md:col-span-2">
            <label htmlFor="patient-sort" className="sr-only">
              Sort pharmacies
            </label>
            <select
              id="patient-sort"
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "distance" | "price")
              }
              className="w-full h-11 px-3 rounded-[12px] border border-[var(--border-strong)] text-xs font-semibold"
            >
              <option value="distance">
                {t("Sort: Nearest", "ক্রম: নিকটস্থ")}
              </option>
              <option value="price">
                {t("Sort: Lowest Price", "ক্রম: সর্বনিম্ন মূল্য")}
              </option>
            </select>
          </div>

          {/* Stock Source Select */}
          <div className="md:col-span-2">
            <label htmlFor="patient-source" className="sr-only">
              Filter stock source
            </label>
            <select
              id="patient-source"
              value={stockSource}
              onChange={(e) =>
                setStockSource(e.target.value as StockSourceFilter)
              }
              className="w-full h-11 px-3 rounded-[12px] border border-[var(--border-strong)] text-xs font-semibold"
            >
              <option value="all">
                {t("Stock: All Sources", "স্টক: সব উৎস")}
              </option>
              <option value="digital">
                {t("Digital Stock Only", "শুধু ডিজিটাল স্টক")}
              </option>
              <option value="manual">
                {t("Manual Confirmed", "ম্যানুয়াল নিশ্চিত")}
              </option>
            </select>
          </div>
        </div>

        {/* View Mode Switcher + Quick Scan Modal Trigger */}
        <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label="Pharma display layout"
            className="inline-flex rounded-[10px] ss-recessed p-1"
          >
            <button
              type="button"
              aria-pressed={viewMode === "cards"}
              onClick={() => setViewMode("cards")}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-xs font-semibold transition-colors",
                viewMode === "cards"
                  ? "bg-[var(--surface-card)] text-[var(--color-primary)] shadow-[var(--shadow-xs)]"
                  : "text-[var(--color-muted)] hover:text-[var(--color-heading)]"
              )}
            >
              <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              {t("Quick Stock Cards", "দ্রুত স্টক কার্ড")}
            </button>
            <button
              type="button"
              aria-pressed={viewMode === "compare"}
              onClick={() => setViewMode("compare")}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-xs font-semibold transition-colors",
                viewMode === "compare"
                  ? "bg-[var(--surface-card)] text-[var(--color-primary)] shadow-[var(--shadow-xs)]"
                  : "text-[var(--color-muted)] hover:text-[var(--color-heading)]"
              )}
            >
              <ListFilter className="w-3.5 h-3.5" aria-hidden="true" />
              {t("Compare All Pharmacies", "সব ফার্মেসি তুলনা")}
            </button>
          </div>

          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--color-heading)] cursor-pointer">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="w-4 h-4 accent-[var(--color-primary)]"
              />
              {t("Confirmed stock only", "শুধু নিশ্চিত স্টক")}
            </label>

            <TextButton
              onClick={() => setScannerOpen(true)}
              className="text-xs"
            >
              <FileScan className="w-3.5 h-3.5" aria-hidden="true" />
              {t("Quick Rx Modal", "দ্রুত স্ক্যান")}
            </TextButton>
          </div>
        </div>
      </section>

      {/* ACTIVE PRESCRIPTION MULTI-MEDICINE FULFILLMENT VIEW */}
      {rxBundle ? (
        <section className="ss-glass-card rounded-[18px] border-[var(--color-primary)] p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[var(--border-default)]">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <StatusBadge tone="teal">
                  Prescription Search Active
                </StatusBadge>
                <span className="text-xs text-[var(--color-muted)]">
                  {rxBundle.sourceTitle}
                </span>
              </div>
              <h2 className="font-display text-xl font-semibold text-[var(--color-heading)]">
                Pharmacies matching your {rxBundle.items.length} confirmed
                medicine{rxBundle.items.length === 1 ? "" : "s"}
              </h2>
            </div>
            <SecondaryButton size="sm" onClick={() => setRxBundle(null)}>
              Exit prescription view
            </SecondaryButton>
          </div>

          <div className="space-y-3">
            {rxPharmacyMatches.map((entry) => (
              <div
                key={entry.pharmacy.id}
                className="ss-recessed rounded-[14px] p-4 sm:p-5 space-y-3.5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-base font-bold text-[var(--color-heading)]">
                        {entry.pharmacy.name}
                      </h3>
                      <StatusBadge
                        tone={
                          entry.matchedCount === entry.totalCount
                            ? "success"
                            : entry.matchedCount > 0
                            ? "warning"
                            : "info"
                        }
                      >
                        {entry.matchedCount === entry.totalCount
                          ? `All ${entry.totalCount} medicines in stock`
                          : entry.matchedCount > 0
                          ? `${entry.matchedCount} of ${entry.totalCount} in stock`
                          : "Manual shelf check required"}
                      </StatusBadge>
                    </div>
                    <p className="text-xs text-[var(--color-muted)] mt-0.5">
                      {entry.pharmacy.distanceKm} km ·{" "}
                      {cleanArea(entry.pharmacy.area)} · {entry.pharmacy.hours}
                    </p>
                  </div>

                  {entry.matchedCount > 0 ? (
                    <div className="flex items-center gap-3">
                      <div className="sm:text-right">
                        <p className="text-base font-bold text-[var(--color-heading)] tabular-nums">
                          {formatBDT(entry.estimatedTotal)}
                        </p>
                        <p className="text-[11px] text-[var(--color-muted)]">
                          Pay at counter
                        </p>
                      </div>
                      <PrimaryButton
                        size="sm"
                        onClick={() =>
                          handleReserveRxAtPharmacy(
                            entry.pharmacy.id,
                            entry.matchedItems
                          )
                        }
                      >
                        Reserve {entry.matchedCount} item
                        {entry.matchedCount === 1 ? "" : "s"}
                      </PrimaryButton>
                    </div>
                  ) : (
                    <SecondaryButton
                      size="sm"
                      onClick={() => {
                        for (const m of entry.matchedItems) {
                          submitManualCheck({
                            customerName: user?.name,
                            pharmacyId: entry.pharmacy.id,
                            medicineId: m.medicineId,
                            requestedQuantity: m.quantity,
                            requestType: "manual_check",
                          });
                        }
                      }}
                    >
                      Request shelf check for all
                    </SecondaryButton>
                  )}
                </div>

                <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-[var(--border-default)] text-xs">
                  {entry.matchedItems.map((mi) => (
                    <li
                      key={mi.medicineId}
                      className="flex items-center justify-between gap-2 rounded-lg bg-[var(--surface-card)] border border-[var(--border-default)] px-3 py-2"
                    >
                      <span className="font-semibold text-[var(--color-heading)] truncate">
                        {mi.quantity} × {mi.name}
                      </span>
                      <span
                        className={
                          mi.inStock
                            ? "text-[var(--status-success-fg)] font-semibold shrink-0"
                            : "text-[var(--color-muted)] shrink-0"
                        }
                      >
                        {mi.inStock
                          ? formatBDT(mi.unitPrice * mi.quantity)
                          : "Check"}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <p className="text-xs text-[var(--color-muted)] flex items-center gap-2">
            <Split
              className="w-4 h-4 text-[var(--color-primary)] shrink-0"
              aria-hidden="true"
            />
            Each pharmacy reservation is confirmed and collected separately in
            person — zero online fee or delivery charge.
          </p>
        </section>
      ) : results.length === 0 ? (
        <EmptyState
          icon={<Search className="w-5 h-5" aria-hidden="true" />}
          title={`No medicine matches “${query}”`}
          description="Check spelling, try the generic name, or scan a prescription slip."
          action={
            <div className="flex flex-col items-center gap-3">
              {suggestions.length > 0 ? (
                <div className="flex flex-wrap justify-center gap-2">
                  {suggestions.map((s) => (
                    <SecondaryButton
                      key={s.id}
                      size="sm"
                      onClick={() => {
                        setQuery(s.name);
                        setSelectedId(s.id);
                      }}
                    >
                      Did you mean {s.name}?
                    </SecondaryButton>
                  ))}
                </div>
              ) : null}
              <TextButton onClick={() => setQuery("")}>Clear search</TextButton>
            </div>
          }
        />
      ) : viewMode === "cards" ? (
        /* 3-COLUMN NEARBY MEDICINE STOCK CARDS GRID */
        quickMedicineCards.length === 0 ? (
          <EmptyState
            title="No medicines match the selected stock filter"
            description="Switch Stock Source back to All Sources or turn off Confirmed stock only to request manual shelf checks."
            action={
              <SecondaryButton
                size="sm"
                onClick={() => {
                  setStockSource("all");
                  setOnlyAvailable(false);
                }}
              >
                Reset stock filters
              </SecondaryButton>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {quickMedicineCards.map(({ med, topRow, totalPharmacies }) => {
              const { pharmacy, avail } = topRow;
              const canReserve =
                avail.kind === "in_stock" || avail.kind === "manual_confirmed";
              const displayPrice = canReserve
                ? avail.price
                : med.indicativePriceBDT;

              return (
                <article
                  key={med.id}
                  className="ss-glass-card rounded-[18px] p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    {/* Top Row: Medicine Name + Prominent Price */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="text-base font-bold text-[var(--color-heading)] leading-snug truncate">
                          {med.name}
                        </h2>
                        <p className="text-xs text-[var(--color-muted)] mt-0.5 truncate">
                          {med.genericName}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="text-base font-extrabold text-[var(--color-primary)] tabular-nums whitespace-nowrap">
                          {formatBDT(displayPrice)}
                        </p>
                        {!canReserve ? (
                          <p className="text-[10px] text-[var(--color-muted)] whitespace-nowrap">
                            MRP est.
                          </p>
                        ) : null}
                      </div>
                    </div>

                    {/* Pharmacy + Consolidated Single Metadata Row */}
                    <div className="pt-2.5 border-t border-[var(--border-default)] space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-[var(--color-heading)] flex items-center gap-1 min-w-0">
                          <span className="truncate">{pharmacy.name}</span>
                          {pharmacy.verificationStatus === "verified" ? (
                            <ShieldCheck
                              className="w-3.5 h-3.5 text-[var(--color-primary)] shrink-0"
                              aria-hidden="true"
                            />
                          ) : null}
                        </p>

                        {avail.kind === "in_stock" ? (
                          <StatusBadge tone={avail.low ? "warning" : "success"}>
                            {avail.low ? "Low Stock" : "Digital"}
                          </StatusBadge>
                        ) : avail.kind === "manual_confirmed" ? (
                          <StatusBadge tone="warning">Manual</StatusBadge>
                        ) : avail.kind === "manual_pending" ? (
                          <StatusBadge tone="info">Checking</StatusBadge>
                        ) : (
                          <StatusBadge tone="neutral">Ask Shelf</StatusBadge>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2 text-xs text-[var(--color-muted)] tabular-nums">
                        <p className="flex flex-wrap items-center gap-1.5">
                          <span className="whitespace-nowrap">
                            {compactPackSize(med.packLabel)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="whitespace-nowrap">
                            {pharmacy.distanceKm} km
                          </span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={cn(
                              "whitespace-nowrap",
                              canReserve &&
                                "font-semibold text-[var(--color-heading)]"
                            )}
                          >
                            {canReserve
                              ? `${avail.qty} packs`
                              : "Unconfirmed"}
                          </span>
                        </p>

                        <button
                          type="button"
                          onClick={() => {
                            setSelectedId(med.id);
                            setViewMode("compare");
                          }}
                          className="text-[11px] font-semibold text-[var(--color-primary)] hover:underline whitespace-nowrap shrink-0"
                        >
                          {t(
                            `All ${totalPharmacies} stores`,
                            `সব ${totalPharmacies}টি দোকান`
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {canReserve ? (
                    <PrimaryButton
                      size="md"
                      className="w-full"
                      onClick={() => {
                        setSelectedId(med.id);
                        setReserveTarget({ medicine: med, row: topRow });
                        setReserveQty(1);
                        setReservedId(null);
                      }}
                    >
                      {t(
                        "Reserve for In-Person Pickup",
                        "সরাসরি সংগ্রহের জন্য রিজার্ভ করুন"
                      )}
                    </PrimaryButton>
                  ) : (
                    <SecondaryButton
                      size="md"
                      className="w-full"
                      onClick={() => {
                        setSelectedId(med.id);
                        setAskTarget({ medicine: med, pharmacy });
                        setAskQty(1);
                        setAskSentId(null);
                      }}
                    >
                      {t("Request Manual Shelf Check", "ম্যানুয়াল স্টক যাচাই")}
                    </SecondaryButton>
                  )}
                </article>
              );
            })}
          </div>
        )
      ) : (
        /* FULL MULTI-PHARMACY COMPARISON VIEW */
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-4 space-y-2.5">
            <h2 className="text-xs font-semibold text-[var(--color-muted)]">
              {query
                ? `${results.length} matching medicine${results.length === 1 ? "" : "s"}`
                : "Select a medicine to compare all counters"}
            </h2>

            <div className="xl:hidden flex gap-2 overflow-x-auto pb-1">
              {results.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedId(m.id)}
                  aria-pressed={medicine?.id === m.id}
                  className={cn(
                    "shrink-0 text-left rounded-[11px] border px-3.5 py-2",
                    medicine?.id === m.id
                      ? "border-[var(--color-primary)] bg-[var(--surface-tinted)]"
                      : "border-[var(--border-default)] bg-[var(--surface-card)]"
                  )}
                >
                  <span className="block text-xs font-bold text-[var(--color-heading)] whitespace-nowrap">
                    {m.name}
                  </span>
                  <span className="block text-[11px] text-[var(--color-muted)] whitespace-nowrap">
                    {m.genericName}
                  </span>
                </button>
              ))}
            </div>

            <ul className="hidden xl:block ss-glass-card rounded-[16px] divide-y divide-[var(--border-default)] overflow-hidden">
              {results.map((m) => {
                const active = medicine?.id === m.id;
                return (
                  <li key={m.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(m.id)}
                      aria-pressed={active}
                      className={cn(
                        "w-full text-left px-4 py-3 flex items-center gap-3 transition-colors",
                        active
                          ? "bg-[var(--surface-tinted)]"
                          : "hover:bg-[var(--surface-elevated)]"
                      )}
                    >
                      <span
                        className={cn(
                          "w-1 self-stretch rounded-full",
                          active ? "bg-[var(--color-primary)]" : "bg-transparent"
                        )}
                        aria-hidden="true"
                      />
                      <span className="flex-1 min-w-0">
                        <span className="block text-sm font-bold text-[var(--color-heading)]">
                          {m.name}
                        </span>
                        <span className="block text-xs text-[var(--color-muted)] truncate">
                          {m.genericName} · {m.packLabel}
                        </span>
                      </span>
                      <ChevronRight
                        className="w-4 h-4 shrink-0 text-[var(--color-muted)]"
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {medicine ? (
            <section className="xl:col-span-8 ss-glass-card rounded-[16px] overflow-hidden">
              <div className="px-5 py-4 border-b border-[var(--border-default)] flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-[var(--color-heading)]">
                    {medicine.name}
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--color-body)]">
                    {medicine.genericName} {medicine.strength} ·{" "}
                    {medicine.dosageForm} · {medicine.packLabel}
                  </p>
                </div>
                {medicine.requiresPrescriptionReview ? (
                  <StatusBadge tone="warning">Prescription needed</StatusBadge>
                ) : null}
              </div>

              {rows.length === 0 ? (
                <div className="p-6">
                  <EmptyState
                    title="No pharmacy matches current stock filters"
                    description="Reset stock filters to view onboarding pharmacies that verify shelves manually."
                    action={
                      <SecondaryButton
                        size="sm"
                        onClick={() => {
                          setOnlyAvailable(false);
                          setStockSource("all");
                        }}
                      >
                        Show all pharmacies
                      </SecondaryButton>
                    }
                  />
                </div>
              ) : (
                <ul className="divide-y divide-[var(--border-default)]">
                  {rows.map((row) => {
                    const { pharmacy, avail } = row;
                    const canReserve =
                      avail.kind === "in_stock" ||
                      avail.kind === "manual_confirmed";
                    return (
                      <li
                        key={pharmacy.id}
                        className="px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h3 className="text-base font-bold text-[var(--color-heading)] truncate">
                              {pharmacy.name}
                            </h3>
                            {pharmacy.verificationStatus === "verified" ? (
                              <ShieldCheck
                                className="w-4 h-4 text-[var(--color-primary)] shrink-0"
                                aria-label="Verified pharmacy"
                              />
                            ) : null}
                          </div>
                          <p className="text-xs text-[var(--color-muted)]">
                            <span className="tabular-nums">
                              {pharmacy.distanceKm} km
                            </span>{" "}
                            · {cleanArea(pharmacy.area)} · {pharmacy.hours}
                          </p>
                          <AvailabilityLine avail={avail} />
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-4 sm:w-52 shrink-0">
                          <div className="sm:text-right">
                            {canReserve ? (
                              <>
                                <p className="text-base font-bold text-[var(--color-heading)] tabular-nums">
                                  {formatBDT(avail.price)}
                                </p>
                                <p className="text-[11px] text-[var(--color-muted)]">
                                  per pack
                                </p>
                              </>
                            ) : (
                              <p className="text-xs text-[var(--color-muted)]">
                                Price on reply
                              </p>
                            )}
                          </div>

                          {canReserve ? (
                            <PrimaryButton
                              onClick={() => {
                                setReserveTarget({ medicine, row });
                                setReserveQty(1);
                                setReservedId(null);
                              }}
                              className="min-w-28"
                            >
                              Reserve
                            </PrimaryButton>
                          ) : avail.kind === "ask_needed" ? (
                            <SecondaryButton
                              onClick={() => {
                                setAskTarget({ medicine, pharmacy });
                                setAskQty(1);
                                setAskSentId(null);
                              }}
                              className="min-w-28"
                            >
                              Ask for stock
                            </SecondaryButton>
                          ) : avail.kind === "manual_pending" ? (
                            <SecondaryButton disabled className="min-w-28">
                              <Clock className="w-4 h-4" aria-hidden="true" />
                              Waiting
                            </SecondaryButton>
                          ) : (
                            <SecondaryButton disabled className="min-w-28">
                              Unavailable
                            </SecondaryButton>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          ) : null}
        </div>
      )}

      {/* Conditional SmartRequest Banner — Prominent only when search results are low or unconfirmed */}
      {showProminentSmartRequest ? (
        <section className="ss-glass-card rounded-[18px] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-[var(--color-primary)]/40">
          <div className="space-y-0.5">
            <h2 className="text-sm sm:text-base font-bold text-[var(--color-heading)]">
              {t(
                "Medicine not listed in digital inventory?",
                "ডিজিটাল তালিকায় কাঙ্ক্ষিত ওষুধ পাচ্ছেন না?"
              )}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--color-body)]">
              Send a{" "}
              <strong className="text-[var(--color-primary)]">
                SmartRequest
              </strong>{" "}
              to nearby onboarding pharmacies in{" "}
              <span className="font-semibold text-[var(--color-heading)]">
                {area}
              </span>{" "}
              to manually verify their physical shelf for{" "}
              <span className="font-semibold text-[var(--color-heading)]">
                {smartRequestSubject}
              </span>
              .
            </p>
          </div>

          <PrimaryButton
            size="md"
            onClick={handleSmartRequestBroadcast}
            className="shrink-0"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            {t("Send SmartRequest", "স্মার্টরিকোয়েস্ট পাঠান")}
          </PrimaryButton>
        </section>
      ) : !rxBundle ? (
        <div className="ss-recessed rounded-[14px] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--color-muted)]">
          <span>
            {t(
              `Need an unlisted strength or brand in ${area}? Ask onboarding pharmacies to check their physical shelf for ${smartRequestSubject}.`,
              `${area}-এ তালিকাভুক্ত নয় এমন কোনো ওষুধ খুঁজছেন? ম্যানুয়াল শেলফ যাচাইয়ের অনুরোধ পাঠান।`
            )}
          </span>
          <SecondaryButton size="sm" onClick={handleSmartRequestBroadcast}>
            <Send className="w-3.5 h-3.5" aria-hidden="true" />
            {t("Send SmartRequest", "স্মার্টরিকোয়েস্ট")}
          </SecondaryButton>
        </div>
      ) : null}

      {/* Prescription Image-to-Search Modal */}
      <PrescriptionScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        catalogue={state.catalogue}
        onApplyPrescription={(items, sourceTitle) =>
          setRxBundle({ items, sourceTitle })
        }
      />

      {/* Reserve Quantity Modal */}
      <Modal
        open={Boolean(reserveTarget && reserveAvail)}
        onClose={() => setReserveTarget(null)}
        title={
          reservedId
            ? "Reservation request sent"
            : `Reserve ${reserveTarget?.medicine.name ?? ""}`
        }
        description={
          reservedId
            ? undefined
            : reserveTarget
            ? `${reserveTarget.row.pharmacy.name} · ${reserveTarget.row.pharmacy.distanceKm} km away`
            : undefined
        }
        footer={
          reservedId ? (
            <>
              <SecondaryButton onClick={() => setReserveTarget(null)}>
                Keep browsing
              </SecondaryButton>
              <PrimaryButton
                onClick={() => {
                  setReserveTarget(null);
                  router.push("/app/reservations");
                }}
              >
                View pickup tracking
              </PrimaryButton>
            </>
          ) : (
            <>
              <SecondaryButton onClick={() => setReserveTarget(null)}>
                Cancel
              </SecondaryButton>
              <PrimaryButton
                onClick={() => {
                  if (!reserveTarget || !reserveAvail) return;
                  const res = requestReservation({
                    customerName: user?.name,
                    pharmacyId: reserveTarget.row.pharmacy.id,
                    medicineId: reserveTarget.medicine.id,
                    quantity: reserveQty,
                    unitPrice: reserveAvail.price,
                    availabilitySource:
                      reserveAvail.kind === "in_stock"
                        ? "digital"
                        : "manual_confirmed",
                  });
                  if (res.ok) {
                    setReservedId(res.state.reservations[0]?.id ?? null);
                  }
                }}
              >
                Send request for {reserveQty} pack{reserveQty === 1 ? "" : "s"}
              </PrimaryButton>
            </>
          )
        }
      >
        {reservedId && reserveTarget ? (
          <div className="text-center py-2 space-y-2">
            <CheckCircle2
              className="w-12 h-12 mx-auto text-[var(--status-success-fg)]"
              aria-hidden="true"
            />
            <p className="text-sm text-[var(--color-body)]">
              <strong className="text-[var(--color-heading)]">
                {reserveTarget.row.pharmacy.name}
              </strong>{" "}
              will review and confirm your request for {reserveQty} pack
              {reserveQty === 1 ? "" : "s"}. Switch to the Pharmacy Portal from
              the header role selector to test confirming it live.
            </p>
            <p className="text-xs text-[var(--color-muted)] tabular-nums">
              Reference {reservedId}
            </p>
          </div>
        ) : reserveAvail && reserveTarget ? (
          <div className="space-y-5">
            <div className="rounded-[12px] bg-[var(--surface-elevated)] border border-[var(--border-default)] px-4 py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--color-heading)]">
                  {reserveTarget.medicine.genericName}{" "}
                  {reserveTarget.medicine.strength}
                </p>
                <p className="text-xs text-[var(--color-muted)]">
                  {reserveTarget.medicine.packLabel}
                </p>
              </div>
              <p className="text-sm font-bold text-[var(--color-heading)] tabular-nums whitespace-nowrap">
                {formatBDT(reserveAvail.price)} / pack
              </p>
            </div>

            <QuantityStepper
              id="app-reserve-qty"
              label="How many packs do you need?"
              value={reserveQty}
              onChange={setReserveQty}
              min={1}
              max={reserveAvail.qty}
              hint={`${reserveAvail.qty} available at this pharmacy`}
            />

            <div className="flex items-center justify-between border-t border-[var(--border-default)] pt-4">
              <span className="text-sm text-[var(--color-body)]">
                Estimated counter total
              </span>
              <span className="text-xl font-bold text-[var(--color-heading)] tabular-nums">
                {formatBDT(reserveAvail.price * reserveQty)}
              </span>
            </div>

            <ul className="space-y-2 text-xs text-[var(--color-body)]">
              <li className="flex gap-2">
                <Clock
                  className="w-4 h-4 shrink-0 text-[var(--color-primary)]"
                  aria-hidden="true"
                />
                The pharmacy confirms first. Packs are held once confirmed.
              </li>
              <li className="flex gap-2">
                <Wallet
                  className="w-4 h-4 shrink-0 text-[var(--color-primary)]"
                  aria-hidden="true"
                />
                Pay the pharmacy directly in person — zero online fee.
              </li>
              {reserveTarget.medicine.requiresPrescriptionReview ? (
                <li className="flex gap-2 text-[var(--status-warning-fg)]">
                  <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Bring a valid prescription for pharmacist check at pickup.
                </li>
              ) : null}
            </ul>
          </div>
        ) : null}
      </Modal>

      {/* Ask-for-stock Modal */}
      <Modal
        open={Boolean(askTarget)}
        onClose={() => setAskTarget(null)}
        title={
          askSentId
            ? "Stock check sent"
            : `Ask ${askTarget?.pharmacy.name ?? ""} to check shelf`
        }
        description={
          askSentId
            ? undefined
            : askTarget
            ? `${askTarget.medicine.name} · ${askTarget.medicine.packLabel}`
            : undefined
        }
        footer={
          askSentId ? (
            <PrimaryButton onClick={() => setAskTarget(null)}>
              Done
            </PrimaryButton>
          ) : (
            <>
              <SecondaryButton onClick={() => setAskTarget(null)}>
                Cancel
              </SecondaryButton>
              <PrimaryButton
                onClick={() => {
                  if (!askTarget) return;
                  const res = submitManualCheck({
                    customerName: user?.name,
                    pharmacyId: askTarget.pharmacy.id,
                    medicineId: askTarget.medicine.id,
                    requestedQuantity: askQty,
                    requestType:
                      askTarget.pharmacy.inventoryMode === "digital"
                        ? "smart_request"
                        : "manual_check",
                  });
                  if (res.ok) {
                    setAskSentId(res.state.manualRequests[0]?.id ?? null);
                  }
                }}
              >
                Send shelf check
              </PrimaryButton>
            </>
          )
        }
      >
        {askSentId ? (
          <div className="text-center py-2 space-y-2">
            <CheckCircle2
              className="w-12 h-12 mx-auto text-[var(--status-success-fg)]"
              aria-hidden="true"
            />
            <p className="text-sm text-[var(--color-body)]">
              Staff at <strong>{askTarget?.pharmacy.name}</strong> have been
              notified to verify their physical shelf. Switch to their Pharmacy
              account in the top role selector to answer live.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <QuantityStepper
              id="app-ask-qty"
              label="How many packs do you need?"
              value={askQty}
              onChange={setAskQty}
              min={1}
              max={30}
            />
            <p className="text-xs text-[var(--color-body)] rounded-[10px] bg-[var(--surface-elevated)] border border-[var(--border-default)] p-3">
              Manual confirmation does not hold stock until the pharmacy replies
              and you submit a reservation.
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default function PatientMedicinesPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-sm text-[var(--color-muted)]">
          Loading Pharma Search…
        </div>
      }
    >
      <PatientMedicinesInner />
    </Suspense>
  );
}
