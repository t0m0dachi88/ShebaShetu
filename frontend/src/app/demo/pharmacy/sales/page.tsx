"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Barcode,
  CheckCircle2,
  QrCode,
  Receipt,
  UserCheck,
} from "lucide-react";
import {
  EmptyState,
  FormField,
  PageHeader,
  PrimaryButton,
  SearchInput,
  SecondaryButton,
  StatusBadge,
} from "@/components/ui/primitives";
import { useDemo } from "@/context/demo-context";
import { formatBDT, formatDateTime } from "@/lib/utils";
import type { SaleChannel } from "@/types/shebasetu";

export default function PharmacySalesPage() {
  const { state, recordCounterSale } = useDemo();

  const pharmacy =
    state.pharmacies.find((p) => p.id === state.activePharmacyId) ??
    state.pharmacies[0];

  const pharmacyItems = useMemo(
    () => state.inventory.filter((i) => i.pharmacyId === pharmacy.id),
    [state.inventory, pharmacy.id]
  );

  const [mode, setMode] = useState<"barcode" | "qr">("barcode");
  const [staffName, setStaffName] = useState(
    pharmacy.staffAccounts[0]?.name ?? "Counter Staff"
  );

  /* Workflow A: Barcode Scan Simulation */
  const [barcodeInput, setBarcodeInput] = useState(
    pharmacyItems[0]?.sku ?? "894110050012"
  );
  const [barcodeQty, setBarcodeQty] = useState<number>(2);

  /* Workflow B: ShebaSetu QR-Assisted Screen */
  const [qrSelectedMedId, setQrSelectedMedId] = useState(
    pharmacyItems[0]?.medicineId ?? "med-napa-500"
  );

  useEffect(() => {
    if (!pharmacy.staffAccounts.some((s) => s.name === staffName)) {
      setStaffName(pharmacy.staffAccounts[0]?.name ?? "Counter Staff");
    }
    if (
      pharmacyItems.length > 0 &&
      !pharmacyItems.some((i) => i.sku === barcodeInput)
    ) {
      setBarcodeInput(pharmacyItems[0].sku);
    }
    if (
      pharmacyItems.length > 0 &&
      !pharmacyItems.some((i) => i.medicineId === qrSelectedMedId)
    ) {
      setQrSelectedMedId(pharmacyItems[0].medicineId);
    }
  }, [pharmacy, pharmacyItems, staffName, barcodeInput, qrSelectedMedId]);
  const [qrQty, setQrQty] = useState<number>(1);

  /* Transaction History Filters */
  const [historyChannel, setHistoryChannel] = useState<"all" | SaleChannel>(
    "all"
  );
  const [historySearch, setHistorySearch] = useState("");

  const matchedBarcodeItem = pharmacyItems.find(
    (item) => item.sku.toLowerCase() === barcodeInput.trim().toLowerCase()
  );

  const matchedQrItem =
    pharmacyItems.find((item) => item.medicineId === qrSelectedMedId) ??
    pharmacyItems[0];

  const filteredSales = useMemo(() => {
    return state.sales
      .filter((s) => s.pharmacyId === pharmacy.id)
      .filter((s) => {
        if (historyChannel !== "all" && s.channel !== historyChannel) {
          return false;
        }
        const q = historySearch.trim().toLowerCase();
        if (
          q &&
          !s.medicineName.toLowerCase().includes(q) &&
          !s.id.toLowerCase().includes(q) &&
          !s.staffName.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      });
  }, [state.sales, pharmacy.id, historyChannel, historySearch]);

  const channelLabel = (ch: SaleChannel) => {
    switch (ch) {
      case "shebasetu_pickup":
        return "ShebaSetu Reservation Pickup";
      case "offline_barcode":
        return "Offline · Barcode Scan";
      case "offline_qr":
        return "Offline · QR-Assisted";
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge={<StatusBadge tone="teal">Counter Sync & Sales Ledger</StatusBadge>}
        title="Offline Counter Sales & Transaction History"
        subtitle="Simple 3-step workflow: Scan or Select → Enter Quantity → Confirm → Inventory updates automatically so ShebaSetu never shows stock already sold at the counter."
        actions={
          <div className="flex items-center gap-2">
            <UserCheck
              className="w-4 h-4 text-[var(--color-primary)]"
              aria-hidden="true"
            />
            <label htmlFor="sales-staff-account" className="sr-only">
              Authorized staff account
            </label>
            <select
              id="sales-staff-account"
              value={staffName}
              onChange={(e) => setStaffName(e.target.value)}
              className="h-9 px-3 rounded-lg border border-[var(--border-strong)] text-xs font-bold"
            >
              {pharmacy.staffAccounts.map((st) => (
                <option key={st.id} value={st.name}>
                  Staff: {st.name}
                </option>
              ))}
            </select>
          </div>
        }
      />

      {pharmacyItems.length === 0 ? (
        <EmptyState
          title="Digital inventory not yet activated for this pharmacy"
          description="Approve extracted stock register rows in the Inventory tab first to enable barcode and QR-assisted counter sales."
        />
      ) : (
        <div className="bg-white rounded-[16px] border border-[var(--border-strong)] p-5 sm:p-6 shadow-[var(--shadow-xs)] space-y-5">
          {/* Mode Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-default)] pb-4">
            <div
              role="tablist"
              aria-label="Offline counter sale recording method"
              className="inline-flex rounded-[11px] bg-[var(--neutral-50)] border border-[var(--border-default)] p-1 gap-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === "barcode"}
                onClick={() => setMode("barcode")}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-[8px] text-xs sm:text-sm font-bold transition-colors ${
                  mode === "barcode"
                    ? "bg-[var(--color-primary)] text-white"
                    : "text-[var(--color-heading)] hover:bg-white"
                }`}
              >
                <Barcode className="w-4 h-4" aria-hidden="true" />
                Method A · Product Barcode Scan
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "qr"}
                onClick={() => setMode("qr")}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-[8px] text-xs sm:text-sm font-bold transition-colors ${
                  mode === "qr"
                    ? "bg-[var(--color-primary)] text-white"
                    : "text-[var(--color-heading)] hover:bg-white"
                }`}
              >
                <QrCode className="w-4 h-4" aria-hidden="true" />
                Method B · ShebaSetu QR-Assisted Screen
              </button>
            </div>

            <span className="text-xs text-[var(--color-muted)]">
              No physical scanner or camera permission required
            </span>
          </div>

          {mode === "barcode" ? (
            /* METHOD A: BARCODE SCANNER SIMULATION */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 space-y-4">
                <FormField
                  id="barcode-sku-input"
                  label="1 · Scan or Enter Medicine Barcode / SKU"
                  hint="Click any sample package barcode pill below to simulate a handheld scan."
                >
                  <input
                    id="barcode-sku-input"
                    type="text"
                    spellCheck={false}
                    value={barcodeInput}
                    onChange={(e) => setBarcodeInput(e.target.value)}
                    placeholder="Enter 12-digit fictional barcode…"
                    className="w-full h-11 px-3.5 rounded-[11px] border border-[var(--border-strong)] text-sm font-mono font-bold tabular-nums"
                  />
                </FormField>

                <div className="flex flex-wrap gap-2">
                  {pharmacyItems.slice(0, 6).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setBarcodeInput(item.sku)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                        barcodeInput.trim() === item.sku
                          ? "bg-[var(--surface-tinted)] text-[var(--color-primary)] border-[#B2DBD4]"
                          : "bg-[var(--neutral-50)] text-[var(--color-heading)] border-[var(--border-default)] hover:bg-white"
                      }`}
                    >
                      <span className="font-mono">{item.sku}</span> · {item.name}
                    </button>
                  ))}
                </div>

                <FormField id="barcode-qty" label="2 · Enter Counter Sale Quantity">
                  <input
                    id="barcode-qty"
                    type="number"
                    min={1}
                    max={100}
                    value={barcodeQty}
                    onChange={(e) =>
                      setBarcodeQty(
                        Math.max(1, Number.parseInt(e.target.value, 10) || 1)
                      )
                    }
                    className="w-40 h-11 px-3.5 rounded-[11px] border border-[var(--border-strong)] text-sm font-bold tabular-nums"
                  />
                </FormField>
              </div>

              <div className="lg:col-span-5 rounded-[14px] bg-[var(--surface-subtle)] border border-[#C3E1DC] p-5 space-y-4">
                <h3 className="text-sm font-bold text-[var(--color-heading)] uppercase tracking-wider">
                  3 · Sale Confirmation Summary
                </h3>

                {matchedBarcodeItem ? (
                  <>
                    <div className="space-y-1.5 text-sm">
                      <p className="text-base font-bold text-[var(--color-heading)]">
                        {matchedBarcodeItem.name}
                      </p>
                      <p className="text-xs text-[var(--color-body)]">
                        {matchedBarcodeItem.genericName} ·{" "}
                        {matchedBarcodeItem.packLabel}
                      </p>
                      <div className="pt-2 space-y-1 text-xs tabular-nums">
                        <div className="flex justify-between">
                          <span>Available Shelf Stock:</span>
                          <strong>{matchedBarcodeItem.availableStock} packs</strong>
                        </div>
                        <div className="flex justify-between">
                          <span>Protected Reserved Stock:</span>
                          <strong>{matchedBarcodeItem.reservedStock} packs</strong>
                        </div>
                        <div className="flex justify-between">
                          <span>Unit Price:</span>
                          <strong>{formatBDT(matchedBarcodeItem.price)}</strong>
                        </div>
                        <div className="flex justify-between text-sm font-bold text-[var(--color-heading)] pt-1 border-t border-[#C3E1DC]">
                          <span>Counter Total ({barcodeQty} packs):</span>
                          <span>
                            {formatBDT(matchedBarcodeItem.price * barcodeQty)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <PrimaryButton
                      className="w-full"
                      onClick={() =>
                        recordCounterSale({
                          pharmacyId: pharmacy.id,
                          medicineId: matchedBarcodeItem.medicineId,
                          quantity: barcodeQty,
                          channel: "offline_barcode",
                          staffName,
                        })
                      }
                    >
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      Confirm Barcode Sale & Deduct Stock
                    </PrimaryButton>
                  </>
                ) : (
                  <p className="text-xs text-[var(--status-danger-fg)] font-medium">
                    No inventory record matched barcode &ldquo;{barcodeInput}
                    &rdquo;. Choose one of the sample barcodes on the left.
                  </p>
                )}
              </div>
            </div>
          ) : (
            /* METHOD B: SHEBASETU QR-ASSISTED SALES SCREEN */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 space-y-4">
                <div className="rounded-[12px] bg-[var(--neutral-50)] border border-[var(--border-default)] p-3.5 text-xs text-[var(--color-body)]">
                  <strong>Product-Linked QR Session:</strong> A static pharmacy
                  QR sticker alone cannot identify which medicine or quantity was
                  sold. This screen links the simulated counter QR session
                  directly to a selected medicine, quantity, and authorized staff
                  member.
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField id="qr-med-select" label="1 · Select Medicine">
                    <select
                      id="qr-med-select"
                      value={matchedQrItem?.medicineId ?? ""}
                      onChange={(e) => setQrSelectedMedId(e.target.value)}
                      className="w-full h-11 px-3 rounded-[11px] border border-[var(--border-strong)] text-sm font-semibold"
                    >
                      {pharmacyItems.map((item) => (
                        <option key={item.id} value={item.medicineId}>
                          {item.name} ({item.availableStock} avail.)
                        </option>
                      ))}
                    </select>
                  </FormField>

                  <FormField id="qr-qty-input" label="2 · Enter Quantity Sold">
                    <input
                      id="qr-qty-input"
                      type="number"
                      min={1}
                      max={100}
                      value={qrQty}
                      onChange={(e) =>
                        setQrQty(
                          Math.max(1, Number.parseInt(e.target.value, 10) || 1)
                        )
                      }
                      className="w-full h-11 px-3.5 rounded-[11px] border border-[var(--border-strong)] text-sm font-bold tabular-nums"
                    />
                  </FormField>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-[14px] bg-[var(--surface-elevated)] border border-[var(--border-default)] text-[var(--color-heading)] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--status-success-fg)] uppercase tracking-wider">
                    Simulated Counter QR Session
                  </span>
                  <span className="text-[11px] text-[var(--color-body)]">
                    No real payment processed
                  </span>
                </div>

                {matchedQrItem ? (
                  <>
                    <div className="flex items-center gap-4 bg-[var(--surface-card)] border border-[var(--border-default)] rounded-[12px] p-3.5">
                      <div
                        aria-hidden="true"
                        className="w-16 h-16 rounded-lg bg-[#FFFFFF] text-[#111111] flex items-center justify-center shrink-0"
                      >
                        <QrCode className="w-11 h-11" />
                      </div>
                      <div className="text-xs space-y-1 min-w-0">
                        <p className="font-bold text-sm text-white truncate">
                          {qrQty} × {matchedQrItem.name}
                        </p>
                        <p className="text-[var(--color-heading)] tabular-nums">
                          Illustrative Counter Amount:{" "}
                          <strong>{formatBDT(matchedQrItem.price * qrQty)}</strong>
                        </p>
                        <p className="text-[var(--color-muted)] tabular-nums">
                          Available before sale: {matchedQrItem.availableStock}{" "}
                          packs
                        </p>
                      </div>
                    </div>

                    <PrimaryButton
                      className="w-full"
                      onClick={() =>
                        recordCounterSale({
                          pharmacyId: pharmacy.id,
                          medicineId: matchedQrItem.medicineId,
                          quantity: qrQty,
                          channel: "offline_qr",
                          staffName,
                        })
                      }
                    >
                      Confirm QR-Assisted Sale & Update Stock
                    </PrimaryButton>
                  </>
                ) : null}
              </div>
            </div>
          )}
        </div>
      )}

      {/* SALES & TRANSACTION HISTORY */}
      <section className="bg-white rounded-[16px] border border-[var(--border-default)] p-5 sm:p-6 shadow-[var(--shadow-xs)] space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex-1 max-w-md">
            <SearchInput
              id="sales-history-search"
              label="Search Sales & Transaction History"
              value={historySearch}
              onChange={setHistorySearch}
              placeholder="Search by Sale ID (SAL-501), medicine, or staff…"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "all", label: "All Channels" },
                { id: "shebasetu_pickup", label: "ShebaSetu Pickup" },
                { id: "offline_barcode", label: "Offline Barcode" },
                { id: "offline_qr", label: "Offline QR" },
              ] as const
            ).map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => setHistoryChannel(ch.id)}
                className={`px-3 py-2 rounded-[9px] text-xs font-semibold border transition-colors ${
                  historyChannel === ch.id
                    ? "bg-[var(--surface-tinted)] text-[var(--color-primary)] border-[#B5DDD6]"
                    : "bg-white text-[var(--color-heading)] border-[var(--border-default)] hover:bg-[var(--neutral-50)]"
                }`}
              >
                {ch.label}
              </button>
            ))}
          </div>
        </div>

        {filteredSales.length === 0 ? (
          <EmptyState
            icon={<Receipt className="w-5 h-5" aria-hidden="true" />}
            title="No sales matched your filter"
            description="Record an offline barcode/QR sale above or clear your channel filter."
            action={
              <SecondaryButton
                size="sm"
                onClick={() => {
                  setHistoryChannel("all");
                  setHistorySearch("");
                }}
              >
                Reset History Filters
              </SecondaryButton>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px] text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[var(--border-strong)] text-[var(--color-muted)] text-xs uppercase tracking-wider">
                  <th className="py-3 pr-4 font-bold">Sale ID</th>
                  <th className="py-3 px-3 font-bold">Medicine</th>
                  <th className="py-3 px-3 font-bold text-right">Qty</th>
                  <th className="py-3 px-3 font-bold text-right">Unit Price</th>
                  <th className="py-3 px-3 font-bold text-right">Total</th>
                  <th className="py-3 px-3 font-bold">Sale Type</th>
                  <th className="py-3 pl-3 font-bold text-right">
                    Staff & Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-default)]">
                {filteredSales.map((sale) => (
                  <tr key={sale.id} className="hover:bg-[var(--neutral-50)]">
                    <td className="py-3 pr-4 font-bold text-[var(--color-primary)] tabular-nums whitespace-nowrap">
                      {sale.id}
                    </td>
                    <td className="py-3 px-3 font-bold text-[var(--color-heading)]">
                      {sale.medicineName}
                    </td>
                    <td className="py-3 px-3 text-right font-bold tabular-nums whitespace-nowrap">
                      {sale.quantity}
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums whitespace-nowrap">
                      {formatBDT(sale.unitPrice)}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-[var(--color-heading)] tabular-nums whitespace-nowrap">
                      {formatBDT(sale.totalAmount)}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <StatusBadge
                        tone={
                          sale.channel === "shebasetu_pickup" ? "teal" : "info"
                        }
                      >
                        {channelLabel(sale.channel)}
                      </StatusBadge>
                    </td>
                    <td className="py-3 pl-3 text-right text-xs text-[var(--color-muted)] whitespace-nowrap">
                      {sale.staffName} · {formatDateTime(sale.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
