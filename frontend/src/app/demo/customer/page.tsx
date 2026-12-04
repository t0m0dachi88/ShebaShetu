"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Bell,
  Camera,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  MapPin,
  PackageCheck,
  Search,
  ShieldCheck,
  Wallet,
  X,
} from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  DangerButton,
  EmptyState,
  PrimaryButton,
  SecondaryButton,
  StatusBadge,
  TextButton,
} from "@/components/ui/primitives";
import { useDemo } from "@/context/demo-context";
import { cn, formatBDT, formatDateTime } from "@/lib/utils";
import type {
  MedicineCatalogueItem,
  Pharmacy,
  Reservation,
} from "@/types/shebasetu";

const AREAS = ["Dhanmondi, Dhaka", "Kalabagan, Dhaka", "Mohammadpur, Dhaka"];
const DEMO_CUSTOMER = "Tanvir Ahmed";

type Availability =
  | { kind: "in_stock"; qty: number; price: number; low: boolean; updatedAt: string }
  | { kind: "manual_confirmed"; qty: number; price: number; by?: string }
  | { kind: "manual_pending" }
  | { kind: "manual_unavailable" }
  | { kind: "ask_needed"; digital: boolean };

type PharmacyRow = {
  pharmacy: Pharmacy;
  avail: Availability;
  sortPrice: number;
};

const cleanArea = (area: string) => area.replace(/\s*\(Illustrative\)/, "");

/* -------------------------------------------------------------------------- */

function AvailabilityLine({ avail }: { avail: Availability }) {
  let tone: "success" | "warning" | "danger" | "neutral" = "neutral";
  let text = "";
  let sub = "";

  switch (avail.kind) {
    case "in_stock":
      tone = avail.low ? "warning" : "success";
      text = avail.low ? `Only ${avail.qty} left` : `${avail.qty} in stock`;
      sub = `Digital stock · updated ${formatDateTime(avail.updatedAt)}`;
      break;
    case "manual_confirmed":
      tone = "success";
      text = `${avail.qty} available`;
      sub = `Confirmed by pharmacy staff${avail.by ? ` (${avail.by})` : ""} · not held yet`;
      break;
    case "manual_pending":
      tone = "warning";
      text = "Checking stock…";
      sub = "You asked this pharmacy to check its shelf";
      break;
    case "manual_unavailable":
      tone = "danger";
      text = "Out of stock";
      sub = "The pharmacy checked and has none right now";
      break;
    case "ask_needed":
      text = avail.digital ? "Not in stock right now" : "Stock not listed online";
      sub = avail.digital
        ? "Ask whether new stock has arrived"
        : "This pharmacy checks its shelf on request";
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
      <p className="flex items-center gap-1.5 text-sm font-semibold" style={{ color }}>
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

const STATUS_META: Record<
  Reservation["status"],
  { label: string; tone: "warning" | "success" | "teal" | "danger" | "neutral" }
> = {
  pending: { label: "Waiting for pharmacy", tone: "warning" },
  confirmed: { label: "Ready for pickup", tone: "success" },
  collected: { label: "Collected", tone: "teal" },
  rejected: { label: "Not accepted", tone: "danger" },
  cancelled: { label: "Cancelled", tone: "neutral" },
  failed: { label: "Not collected", tone: "neutral" },
};

function ReservationProgress({ status }: { status: Reservation["status"] }) {
  const idx =
    status === "pending" ? 0 : status === "confirmed" ? 1 : status === "collected" ? 2 : -1;
  if (idx < 0) return null;
  const steps = ["Requested", "Confirmed", "Collected"];

  return (
    <ol className="flex items-center gap-2" aria-label="Reservation progress">
      {steps.map((label, i) => {
        const done = i < idx || (i === idx && status === "collected");
        const current = i === idx && !done;
        return (
          <li key={label} className="flex items-center gap-2 flex-1 last:flex-none">
            <span
              className={cn(
                "flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap",
                done || current ? "text-[var(--color-heading)]" : "text-[var(--color-muted)]"
              )}
            >
              <span
                className={cn(
                  "w-5 h-5 rounded-full flex items-center justify-center border",
                  done
                    ? "bg-[var(--color-primary)] border-[var(--color-primary)] text-white"
                    : current
                    ? "border-[var(--color-primary)] text-[var(--color-primary)] bg-white"
                    : "border-[var(--border-strong)] bg-white"
                )}
                aria-hidden="true"
              >
                {done ? <Check className="w-3 h-3" /> : current ? <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-primary)]" /> : null}
              </span>
              {label}
              {current ? <span className="sr-only">(current step)</span> : null}
            </span>
            {i < steps.length - 1 ? (
              <span
                className={cn(
                  "h-px flex-1 min-w-4",
                  i < idx ? "bg-[var(--color-primary)]" : "bg-[var(--border-strong)]"
                )}
                aria-hidden="true"
              />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

/* -------------------------------------------------------------------------- */

function CustomerDemoContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    state,
    requestReservation,
    submitManualCheck,
    cancelExistingReservation,
    markNotificationsRead,
    setActivePharmacy,
  } = useDemo();

  const [tab, setTab] = useState<"find" | "reservations">("find");
  const [area, setArea] = useState(AREAS[0]);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState("med-napa-500");
  const [sortBy, setSortBy] = useState<"distance" | "price">("distance");
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const [reserveFor, setReserveFor] = useState<PharmacyRow | null>(null);
  const [reserveQty, setReserveQty] = useState(1);
  const [reservedId, setReservedId] = useState<string | null>(null);

  const [askFor, setAskFor] = useState<Pharmacy | null>(null);
  const [askQty, setAskQty] = useState(1);
  const [askSentId, setAskSentId] = useState<string | null>(null);

  const [rxOpen, setRxOpen] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<Reservation | null>(null);

  useEffect(() => {
    const q = searchParams.get("q");
    if (q) {
      setQuery(q);
      const found = state.catalogue.find(
        (m) => m.name.toLowerCase() === q.toLowerCase()
      );
      if (found) setSelectedId(found.id);
    }
    if (searchParams.get("tab") === "reservations") setTab("reservations");
    // only on first load of the query string
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  /* ---------------------------- Search & results ---------------------------- */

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

  const rows: PharmacyRow[] = useMemo(() => {
    if (!medicine) return [];
    const list = state.pharmacies.map((pharmacy): PharmacyRow => {
      const inv = state.inventory.find(
        (i) => i.pharmacyId === pharmacy.id && i.medicineId === medicine.id
      );
      const manual = state.manualRequests.find(
        (r) => r.pharmacyId === pharmacy.id && r.medicineId === medicine.id
      );

      let avail: Availability;
      if (pharmacy.inventoryMode === "digital" && inv && inv.availableStock > 0) {
        avail = {
          kind: "in_stock",
          qty: inv.availableStock,
          price: inv.price,
          low: inv.availableStock <= inv.lowStockThreshold,
          updatedAt: inv.lastUpdatedAt,
        };
      } else if (manual?.status === "available_confirmed") {
        avail = {
          kind: "manual_confirmed",
          qty: manual.confirmedAvailableQty ?? 1,
          price: manual.confirmedUnitPrice ?? medicine.indicativePriceBDT,
          by: manual.confirmedByStaff,
        };
      } else if (manual?.status === "pending") {
        avail = { kind: "manual_pending" };
      } else if (manual?.status === "unavailable") {
        avail = { kind: "manual_unavailable" };
      } else {
        avail = { kind: "ask_needed", digital: pharmacy.inventoryMode === "digital" };
      }

      const sortPrice =
        avail.kind === "in_stock" || avail.kind === "manual_confirmed"
          ? avail.price
          : Number.POSITIVE_INFINITY;
      return { pharmacy, avail, sortPrice };
    });

    return list
      .filter((r) =>
        onlyAvailable
          ? r.avail.kind === "in_stock" || r.avail.kind === "manual_confirmed"
          : true
      )
      .sort((a, b) =>
        sortBy === "price" && a.sortPrice !== b.sortPrice
          ? a.sortPrice - b.sortPrice
          : a.pharmacy.distanceKm - b.pharmacy.distanceKm
      );
  }, [medicine, state.pharmacies, state.inventory, state.manualRequests, sortBy, onlyAvailable]);

  /* ------------------------------ Reservations ------------------------------ */

  const myReservations = state.reservations.filter((r) =>
    r.customerName.startsWith(DEMO_CUSTOMER)
  );
  const activeReservations = myReservations.filter(
    (r) => r.status === "pending" || r.status === "confirmed"
  );
  const pastReservations = myReservations.filter(
    (r) => r.status !== "pending" && r.status !== "confirmed"
  );
  const myIds = new Set(myReservations.map((r) => r.id));
  const updates = state.notifications.filter(
    (n) =>
      n.audience === "customer" &&
      (!n.relatedReservationId || myIds.has(n.relatedReservationId))
  );
  const unreadCount = updates.filter((n) => !n.read).length;

  /* -------------------------------- Actions -------------------------------- */

  const openReserve = (row: PharmacyRow) => {
    setReserveFor(row);
    setReserveQty(1);
    setReservedId(null);
  };

  const submitReserve = () => {
    if (!reserveFor || !medicine) return;
    const a = reserveFor.avail;
    if (a.kind !== "in_stock" && a.kind !== "manual_confirmed") return;
    const res = requestReservation({
      pharmacyId: reserveFor.pharmacy.id,
      medicineId: medicine.id,
      quantity: reserveQty,
      unitPrice: a.price,
      availabilitySource: a.kind === "in_stock" ? "digital" : "manual_confirmed",
    });
    if (res.ok) setReservedId(res.state.reservations[0]?.id ?? null);
  };

  const openAsk = (pharmacy: Pharmacy) => {
    setAskFor(pharmacy);
    setAskQty(1);
    setAskSentId(null);
  };

  const submitAsk = () => {
    if (!askFor || !medicine) return;
    const res = submitManualCheck({
      pharmacyId: askFor.id,
      medicineId: medicine.id,
      requestedQuantity: askQty,
      requestType: askFor.inventoryMode === "digital" ? "smart_request" : "manual_check",
    });
    if (res.ok) setAskSentId(res.state.manualRequests[0]?.id ?? null);
  };

  const openPharmacyView = (pharmacyId: string) => {
    setActivePharmacy(pharmacyId);
    router.push("/demo/pharmacy/reservations");
  };

  const reserveAvail =
    reserveFor &&
    (reserveFor.avail.kind === "in_stock" || reserveFor.avail.kind === "manual_confirmed")
      ? reserveFor.avail
      : null;

  /* --------------------------------- Render --------------------------------- */

  return (
    <div>
      {/* Header */}
      <section className="surface-hero-mesh border-b border-[var(--border-default)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 sm:pt-9">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--color-heading)]">
            Find a medicine nearby
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-[var(--color-body)]">
            See which pharmacies have it, reserve it, and pay when you pick it up.
          </p>

          {tab === "find" ? (
            <div className="mt-5 flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <label htmlFor="medicine-search" className="sr-only">
                  Search by medicine or generic name
                </label>
                <Search
                  className="w-5 h-5 text-[var(--color-muted)] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="medicine-search"
                  type="search"
                  autoComplete="off"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search medicine or generic name, e.g. Napa or Omeprazole…"
                  className="w-full h-12 pl-12 pr-11 rounded-[12px] border border-[var(--border-strong)] bg-white text-base text-[var(--color-heading)] placeholder:text-[var(--color-muted)] focus:border-[var(--color-primary)]"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-[var(--color-muted)] hover:bg-[var(--neutral-100)]"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                ) : null}
              </div>

              <div className="relative sm:w-56">
                <label htmlFor="area-select" className="sr-only">
                  Your area
                </label>
                <MapPin
                  className="w-4 h-4 text-[var(--color-primary)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <select
                  id="area-select"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full h-12 pl-9 pr-3 rounded-[12px] border border-[var(--border-strong)] text-sm font-semibold"
                >
                  {AREAS.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ) : null}

          {/* Tabs */}
          <div role="tablist" aria-label="Customer views" className="mt-5 flex gap-6">
            {(
              [
                { id: "find", label: "Find medicine", count: 0 },
                { id: "reservations", label: "My reservations", count: activeReservations.length },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  "relative pb-3 text-sm font-semibold transition-colors border-b-2 -mb-px",
                  tab === t.id
                    ? "text-[var(--color-primary)] border-[var(--color-primary)]"
                    : "text-[var(--color-body)] border-transparent hover:text-[var(--color-heading)]"
                )}
              >
                {t.label}
                {t.count > 0 ? (
                  <span className="ml-2 px-1.5 py-0.5 rounded-full text-[11px] font-bold bg-[var(--surface-tinted)] text-[var(--color-primary)] tabular-nums">
                    {t.count}
                  </span>
                ) : null}
                {t.id === "reservations" && unreadCount > 0 ? (
                  <span
                    className="absolute -top-0.5 -right-2.5 w-2 h-2 rounded-full bg-[var(--status-warning-fg)]"
                    aria-label={`${unreadCount} new updates`}
                  />
                ) : null}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {tab === "find" ? (
          results.length === 0 ? (
            <EmptyState
              icon={<Search className="w-5 h-5" aria-hidden="true" />}
              title={`No medicine matches “${query}”`}
              description="Check the spelling or try the generic name."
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
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Medicine list */}
              <aside className="lg:col-span-4" aria-label="Matching medicines">
                <div className="flex items-center justify-between mb-2.5">
                  <h2 className="text-sm font-semibold text-[var(--color-heading)]">
                    {query ? `${results.length} matching medicine${results.length === 1 ? "" : "s"}` : "Medicines"}
                  </h2>
                  <TextButton onClick={() => setRxOpen(true)} className="text-xs">
                    <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                    Use prescription photo
                  </TextButton>
                </div>

                {/* Mobile: horizontal scroller */}
                <div className="lg:hidden -mx-4 px-4 flex gap-2 overflow-x-auto pb-1 snap-x">
                  {results.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedId(m.id)}
                      aria-pressed={medicine?.id === m.id}
                      className={cn(
                        "snap-start shrink-0 text-left rounded-[12px] border px-3.5 py-2.5",
                        medicine?.id === m.id
                          ? "border-[var(--color-primary)] bg-[var(--surface-subtle)]"
                          : "border-[var(--border-default)] bg-white"
                      )}
                    >
                      <span className="block text-sm font-bold text-[var(--color-heading)] whitespace-nowrap">
                        {m.name}
                      </span>
                      <span className="block text-xs text-[var(--color-muted)] whitespace-nowrap">
                        {m.genericName}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Desktop: list */}
                <ul className="hidden lg:block bg-white rounded-[14px] border border-[var(--border-default)] divide-y divide-[var(--border-default)] overflow-hidden">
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
                            active ? "bg-[var(--surface-subtle)]" : "hover:bg-[var(--neutral-50)]"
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
                            className={cn(
                              "w-4 h-4 shrink-0",
                              active ? "text-[var(--color-primary)]" : "text-[var(--border-strong)]"
                            )}
                            aria-hidden="true"
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </aside>

              {/* Pharmacies for selected medicine */}
              {medicine ? (
                <section className="lg:col-span-8" aria-labelledby="pharmacy-results-heading">
                  <div className="bg-white rounded-[14px] border border-[var(--border-default)] overflow-hidden">
                    <div className="px-4 sm:px-5 py-4 border-b border-[var(--border-default)]">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h2
                            id="pharmacy-results-heading"
                            className="text-lg font-bold text-[var(--color-heading)]"
                          >
                            {medicine.name}
                          </h2>
                          <p className="text-sm text-[var(--color-body)]">
                            {medicine.genericName} {medicine.strength} · {medicine.dosageForm} ·{" "}
                            {medicine.packLabel}
                          </p>
                        </div>
                        {medicine.requiresPrescriptionReview ? (
                          <StatusBadge tone="warning">Prescription needed</StatusBadge>
                        ) : null}
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <div
                          role="group"
                          aria-label="Sort pharmacies"
                          className="inline-flex rounded-[10px] bg-[var(--neutral-100)] p-1"
                        >
                          {(
                            [
                              { id: "distance", label: "Nearest" },
                              { id: "price", label: "Lowest price" },
                            ] as const
                          ).map((s) => (
                            <button
                              key={s.id}
                              type="button"
                              aria-pressed={sortBy === s.id}
                              onClick={() => setSortBy(s.id)}
                              className={cn(
                                "px-3 py-1.5 rounded-[8px] text-xs font-semibold transition-colors",
                                sortBy === s.id
                                  ? "bg-white text-[var(--color-heading)] shadow-[var(--shadow-xs)]"
                                  : "text-[var(--color-body)] hover:text-[var(--color-heading)]"
                              )}
                            >
                              {s.label}
                            </button>
                          ))}
                        </div>

                        <label className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--color-heading)] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={onlyAvailable}
                            onChange={(e) => setOnlyAvailable(e.target.checked)}
                            className="w-4 h-4 accent-[var(--color-primary)]"
                          />
                          Available now only
                        </label>
                      </div>
                    </div>

                    {rows.length === 0 ? (
                      <div className="p-6">
                        <EmptyState
                          title="No pharmacy has confirmed stock yet"
                          description="Turn off “Available now only” to ask pharmacies to check their shelves."
                          action={
                            <SecondaryButton size="sm" onClick={() => setOnlyAvailable(false)}>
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
                            avail.kind === "in_stock" || avail.kind === "manual_confirmed";
                          return (
                            <li
                              key={pharmacy.id}
                              className="px-4 sm:px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5"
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
                                  <span className="tabular-nums">{pharmacy.distanceKm} km</span> ·{" "}
                                  {cleanArea(pharmacy.area)} · {pharmacy.hours}
                                </p>
                                <AvailabilityLine avail={avail} />
                              </div>

                              <div className="flex items-center justify-between sm:justify-end gap-4 sm:w-56 shrink-0">
                                <div className="sm:text-right">
                                  {canReserve ? (
                                    <>
                                      <p className="text-base font-bold text-[var(--color-heading)] tabular-nums">
                                        {formatBDT(avail.price)}
                                      </p>
                                      <p className="text-[11px] text-[var(--color-muted)]">per pack</p>
                                    </>
                                  ) : (
                                    <p className="text-xs text-[var(--color-muted)]">
                                      Price after check
                                    </p>
                                  )}
                                </div>

                                {canReserve ? (
                                  <PrimaryButton onClick={() => openReserve(row)} className="min-w-28">
                                    Reserve
                                  </PrimaryButton>
                                ) : avail.kind === "ask_needed" ? (
                                  <SecondaryButton onClick={() => openAsk(pharmacy)} className="min-w-28">
                                    Ask for stock
                                  </SecondaryButton>
                                ) : avail.kind === "manual_pending" ? (
                                  <div className="text-right">
                                    <SecondaryButton disabled className="min-w-28">
                                      <Clock className="w-4 h-4" aria-hidden="true" />
                                      Waiting
                                    </SecondaryButton>
                                    <button
                                      type="button"
                                      onClick={() => openPharmacyView(pharmacy.id)}
                                      className="block mt-1 ml-auto text-[11px] font-semibold text-[var(--color-primary)] hover:underline"
                                    >
                                      Demo: reply as pharmacy
                                    </button>
                                  </div>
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
                  </div>
                  <p className="mt-3 text-xs text-[var(--color-muted)]">
                    Pharmacies, distances, stock and prices are illustrative demo data. Search order is
                    never affected by a pharmacy&apos;s subscription plan.
                  </p>
                </section>
              ) : null}
            </div>
          )
        ) : (
          /* ---------------------------- My reservations ---------------------------- */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 space-y-6">
              {myReservations.length === 0 ? (
                <EmptyState
                  icon={<PackageCheck className="w-5 h-5" aria-hidden="true" />}
                  title="No reservations yet"
                  description="Find a medicine and reserve it at a nearby pharmacy."
                  action={<PrimaryButton onClick={() => setTab("find")}>Find a medicine</PrimaryButton>}
                />
              ) : null}

              {activeReservations.length > 0 ? (
                <section aria-labelledby="active-res-heading" className="space-y-3">
                  <h2 id="active-res-heading" className="text-sm font-semibold text-[var(--color-heading)]">
                    Active
                  </h2>
                  {activeReservations.map((r) => (
                    <article
                      key={r.id}
                      className="bg-white rounded-[14px] border border-[var(--border-default)] p-4 sm:p-5 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="text-base font-bold text-[var(--color-heading)]">
                            {r.quantity} × {r.medicineName}
                          </h3>
                          <p className="text-sm text-[var(--color-body)]">
                            {r.pharmacyName} · {cleanArea(r.pharmacyArea)}
                          </p>
                          <p className="text-xs text-[var(--color-muted)] mt-0.5 tabular-nums">
                            {r.id} · requested {formatDateTime(r.createdAt)}
                          </p>
                        </div>
                        <StatusBadge tone={STATUS_META[r.status].tone}>
                          {STATUS_META[r.status].label}
                        </StatusBadge>
                      </div>

                      <ReservationProgress status={r.status} />

                      {r.status === "confirmed" ? (
                        <div className="rounded-[12px] bg-[var(--surface-subtle)] border border-[#C6E3DD] p-4 flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="text-xs font-semibold text-[var(--color-body)]">Pickup code</p>
                            <p className="text-2xl font-extrabold tracking-wide text-[var(--color-heading)] tabular-nums">
                              {r.pickupCode}
                            </p>
                          </div>
                          <div className="sm:text-right">
                            <p className="text-xs font-semibold text-[var(--color-body)]">Pay at the counter</p>
                            <p className="text-lg font-bold text-[var(--color-heading)] tabular-nums">
                              {formatBDT(r.totalAmount)}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm text-[var(--color-body)]">
                          Waiting for {r.pharmacyName} to confirm. Nothing is charged, and stock is held
                          once they confirm.
                        </p>
                      )}

                      {r.requiresPrescriptionReview ? (
                        <p className="text-xs text-[var(--status-warning-fg)]">
                          Bring your prescription — the pharmacist checks it before handing over.
                        </p>
                      ) : null}

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        {r.status === "pending" ? (
                          <button
                            type="button"
                            onClick={() => openPharmacyView(r.pharmacyId)}
                            className="text-xs font-semibold text-[var(--color-primary)] hover:underline"
                          >
                            Demo: confirm as pharmacy →
                          </button>
                        ) : (
                          <span />
                        )}
                        <DangerButton size="sm" onClick={() => setCancelTarget(r)}>
                          Cancel reservation
                        </DangerButton>
                      </div>
                    </article>
                  ))}
                </section>
              ) : null}

              {pastReservations.length > 0 ? (
                <section aria-labelledby="past-res-heading" className="space-y-3">
                  <h2 id="past-res-heading" className="text-sm font-semibold text-[var(--color-heading)]">
                    Past
                  </h2>
                  <ul className="bg-white rounded-[14px] border border-[var(--border-default)] divide-y divide-[var(--border-default)]">
                    {pastReservations.map((r) => (
                      <li key={r.id} className="px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[var(--color-heading)]">
                            {r.quantity} × {r.medicineName}
                          </p>
                          <p className="text-xs text-[var(--color-muted)]">
                            {r.pharmacyName} · {formatBDT(r.totalAmount)}
                            {r.rejectionReason ? ` · ${r.rejectionReason}` : ""}
                          </p>
                        </div>
                        <StatusBadge tone={STATUS_META[r.status].tone}>
                          {STATUS_META[r.status].label}
                        </StatusBadge>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}
            </div>

            {/* Updates */}
            <aside
              aria-labelledby="updates-heading"
              className="lg:col-span-4 bg-white rounded-[14px] border border-[var(--border-default)] p-4 sm:p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h2 id="updates-heading" className="text-sm font-semibold text-[var(--color-heading)] flex items-center gap-2">
                  <Bell className="w-4 h-4 text-[var(--color-primary)]" aria-hidden="true" />
                  Updates
                </h2>
                {unreadCount > 0 ? (
                  <TextButton className="text-xs" onClick={() => markNotificationsRead("customer")}>
                    Mark all read
                  </TextButton>
                ) : null}
              </div>
              {updates.length === 0 ? (
                <p className="text-sm text-[var(--color-muted)]">No updates yet.</p>
              ) : (
                <ul className="space-y-2.5">
                  {updates.slice(0, 8).map((n) => (
                    <li
                      key={n.id}
                      className={cn(
                        "rounded-[10px] p-3 text-xs",
                        n.read ? "bg-[var(--neutral-50)]" : "bg-[var(--surface-subtle)] border border-[#C6E3DD]"
                      )}
                    >
                      <p className="font-semibold text-[var(--color-heading)]">{n.title}</p>
                      <p className="mt-0.5 text-[var(--color-body)] leading-relaxed">{n.message}</p>
                      <p className="mt-1 text-[10px] text-[var(--color-muted)]">{formatDateTime(n.createdAt)}</p>
                    </li>
                  ))}
                </ul>
              )}
              <p className="text-[11px] text-[var(--color-muted)]">
                Shown in the app only — no real SMS or push message is sent.
              </p>
            </aside>
          </div>
        )}
      </div>

      {/* ------------------------------ Reserve dialog ------------------------------ */}
      <Modal
        open={Boolean(reserveFor && reserveAvail && medicine)}
        onClose={() => setReserveFor(null)}
        title={reservedId ? "Reservation request sent" : `Reserve ${medicine?.name ?? ""}`}
        description={
          reservedId
            ? undefined
            : reserveFor
            ? `${reserveFor.pharmacy.name} · ${reserveFor.pharmacy.distanceKm} km away`
            : undefined
        }
        footer={
          reservedId ? (
            <>
              <SecondaryButton onClick={() => setReserveFor(null)}>Keep browsing</SecondaryButton>
              <PrimaryButton
                onClick={() => {
                  setReserveFor(null);
                  setTab("reservations");
                }}
              >
                View my reservations
              </PrimaryButton>
            </>
          ) : (
            <>
              <SecondaryButton onClick={() => setReserveFor(null)}>Cancel</SecondaryButton>
              <PrimaryButton onClick={submitReserve}>
                Send request for {reserveQty} pack{reserveQty === 1 ? "" : "s"}
              </PrimaryButton>
            </>
          )
        }
      >
        {reservedId && reserveFor ? (
          <div className="text-center py-2">
            <CheckCircle2 className="w-12 h-12 mx-auto text-[var(--status-success-fg)]" aria-hidden="true" />
            <p className="mt-3 text-sm text-[var(--color-body)]">
              <strong className="text-[var(--color-heading)]">{reserveFor.pharmacy.name}</strong> will
              confirm your request for {reserveQty} pack{reserveQty === 1 ? "" : "s"}. You can follow
              its status in My reservations.
            </p>
            <p className="mt-2 text-xs text-[var(--color-muted)] tabular-nums">Reference {reservedId}</p>
          </div>
        ) : reserveAvail && medicine ? (
          <div className="space-y-5">
            <div className="rounded-[12px] bg-[var(--neutral-50)] border border-[var(--border-default)] px-4 py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--color-heading)]">
                  {medicine.genericName} {medicine.strength}
                </p>
                <p className="text-xs text-[var(--color-muted)]">{medicine.packLabel}</p>
              </div>
              <p className="text-sm font-bold text-[var(--color-heading)] tabular-nums whitespace-nowrap">
                {formatBDT(reserveAvail.price)} <span className="font-normal text-[var(--color-muted)]">/ pack</span>
              </p>
            </div>

            <QuantityStepper
              id="reserve-qty"
              label="How many packs do you need?"
              value={reserveQty}
              onChange={setReserveQty}
              min={1}
              max={reserveAvail.qty}
              hint={`${reserveAvail.qty} available at this pharmacy`}
            />

            <div className="flex items-center justify-between border-t border-[var(--border-default)] pt-4">
              <span className="text-sm text-[var(--color-body)]">Estimated total</span>
              <span className="text-xl font-bold text-[var(--color-heading)] tabular-nums">
                {formatBDT(reserveAvail.price * reserveQty)}
              </span>
            </div>

            <ul className="space-y-2.5 text-xs text-[var(--color-body)]">
              <li className="flex gap-2.5">
                <Clock className="w-4 h-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
                The pharmacy confirms first. Your packs are held once they confirm.
              </li>
              <li className="flex gap-2.5">
                <Wallet className="w-4 h-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
                Pay the pharmacy when you collect. No online payment and no extra fee.
              </li>
              {medicine.requiresPrescriptionReview ? (
                <li className="flex gap-2.5 text-[var(--status-warning-fg)]">
                  <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Bring your prescription — the pharmacist checks it before handing over.
                </li>
              ) : null}
            </ul>
          </div>
        ) : null}
      </Modal>

      {/* ------------------------------ Ask-for-stock dialog ------------------------------ */}
      <Modal
        open={Boolean(askFor && medicine)}
        onClose={() => setAskFor(null)}
        title={askSentId ? "Stock check requested" : `Ask ${askFor?.name ?? ""} to check stock`}
        description={askSentId ? undefined : medicine ? `${medicine.name} · ${medicine.packLabel}` : undefined}
        footer={
          askSentId && askFor ? (
            <>
              <SecondaryButton onClick={() => setAskFor(null)}>Done</SecondaryButton>
              <PrimaryButton onClick={() => openPharmacyView(askFor.id)}>
                Demo: reply as pharmacy
              </PrimaryButton>
            </>
          ) : (
            <>
              <SecondaryButton onClick={() => setAskFor(null)}>Cancel</SecondaryButton>
              <PrimaryButton onClick={submitAsk}>Send request</PrimaryButton>
            </>
          )
        }
      >
        {askSentId ? (
          <div className="text-center py-2">
            <CheckCircle2 className="w-12 h-12 mx-auto text-[var(--status-success-fg)]" aria-hidden="true" />
            <p className="mt-3 text-sm text-[var(--color-body)]">
              Staff will check the shelf and reply with quantity and price. You&apos;ll see the answer next
              to the pharmacy in your search results.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            <QuantityStepper
              id="ask-qty"
              label="How many packs do you need?"
              value={askQty}
              onChange={setAskQty}
              min={1}
              max={30}
            />
            <p className="text-xs text-[var(--color-body)] rounded-[10px] bg-[var(--neutral-50)] border border-[var(--border-default)] p-3">
              This pharmacy hasn&apos;t put this item online yet. Asking doesn&apos;t reserve anything — once
              they confirm, you can reserve it.
            </p>
          </div>
        )}
      </Modal>

      {/* ------------------------------ Prescription helper ------------------------------ */}
      <Modal
        open={rxOpen}
        onClose={() => setRxOpen(false)}
        title="Search using a prescription photo"
        description="Simulated example — no image is uploaded or read. Confirm each medicine yourself."
      >
        <ul className="space-y-2.5">
          {[
            { label: "Tab. Napa 500mg", id: "med-napa-500" },
            { label: "Cap. Seclo 20mg", id: "med-seclo-20" },
          ].map((c) => {
            const m = state.catalogue.find((x) => x.id === c.id);
            return (
              <li
                key={c.id}
                className="rounded-[12px] border border-[var(--border-default)] p-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[var(--color-heading)]">“{c.label}”</p>
                  <p className="text-xs text-[var(--color-muted)]">
                    Looks like {m?.name} ({m?.genericName})
                  </p>
                </div>
                <SecondaryButton
                  size="sm"
                  onClick={() => {
                    setQuery("");
                    setSelectedId(c.id);
                    setRxOpen(false);
                  }}
                >
                  Use this
                </SecondaryButton>
              </li>
            );
          })}
          <li className="rounded-[12px] border border-[var(--status-warning-border)] bg-[#FFFDF7] p-3.5">
            <p className="text-sm font-semibold text-[var(--color-heading)]">“Tab. Mon… [unclear]”</p>
            <p className="text-xs text-[var(--status-warning-fg)] mt-0.5">
              Couldn&apos;t read the strength, so we won&apos;t guess. Check your prescription or ask a pharmacist.
            </p>
          </li>
        </ul>
      </Modal>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel this reservation?"
        description={
          cancelTarget?.stockReserved
            ? `The ${cancelTarget.quantity} pack(s) held for you at ${cancelTarget.pharmacyName} will be released for other customers.`
            : "The pharmacy hasn't confirmed yet, so nothing is held. Your request will be withdrawn."
        }
        confirmLabel="Cancel reservation"
        cancelLabel="Keep it"
        tone="danger"
        onConfirm={() => {
          if (cancelTarget) cancelExistingReservation(cancelTarget.id, "customer");
        }}
        onClose={() => setCancelTarget(null)}
      />
    </div>
  );
}

export default function CustomerDemoPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-6xl mx-auto px-4 py-12 text-sm text-[var(--color-muted)]">
          Loading…
        </div>
      }
    >
      <CustomerDemoContent />
    </Suspense>
  );
}
