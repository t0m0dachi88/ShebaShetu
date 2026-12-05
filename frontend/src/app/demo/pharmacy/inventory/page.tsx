"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  Edit3,
  FileScan,
  Package,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import {
  EmptyState,
  FormField,
  PageHeader,
  PrimaryButton,
  SearchInput,
  SecondaryButton,
  StatusBadge,
  TextButton,
} from "@/components/ui/primitives";
import { SAMPLE_REGISTER_TEMPLATES } from "@/data/mock-data";
import { useDemo } from "@/context/demo-context";
import { getStockHealthStatus, isExpiringSoon } from "@/lib/business-rules";
import { formatBDT } from "@/lib/utils";
import type { DosageForm, Medicine, RegisterDraftRow } from "@/types/shebasetu";

function PharmacyInventoryContent() {
  const searchParams = useSearchParams();
  const { state, adjustStock, addMedicine, approveRegisterDigitisation } =
    useDemo();

  const pharmacy =
    state.pharmacies.find((p) => p.id === state.activePharmacyId) ??
    state.pharmacies[0];

  const [activeTab, setActiveTab] = useState<"catalogue" | "digitize">(
    "catalogue"
  );

  useEffect(() => {
    if (searchParams.get("tab") === "digitize") {
      setActiveTab("digitize");
    }
  }, [searchParams]);

  /* Catalogue Filters & Modals */
  const [search, setSearch] = useState("");
  const [stockFilter, setStockFilter] = useState<
    "all" | "low" | "expiring" | "reserved"
  >("all");
  const [adjustTarget, setAdjustTarget] = useState<Medicine | null>(null);
  const [deltaQty, setDeltaQty] = useState<number>(10);
  const [editPrice, setEditPrice] = useState<number>(12);
  const [editThreshold, setEditThreshold] = useState<number>(10);
  const [editExpiry, setEditExpiry] = useState<string>("2027-10-31");
  const [adjustReason, setAdjustReason] = useState<string>(
    "Received verified supplier restock batch"
  );

  /* Add Medicine Modal */
  const [addOpen, setAddOpen] = useState(false);
  const [newMed, setNewMed] = useState({
    name: "",
    genericName: "",
    strength: "500mg",
    dosageForm: "Tablet" as DosageForm,
    packLabel: "Strip of 10 tablets",
    manufacturer: "Local Pharma (Demo)",
    sku: "",
    batchNumber: "B26-NEW",
    price: 30,
    availableStock: 20,
    lowStockThreshold: 8,
    expiryDate: "2027-12-31",
    requiresPrescriptionReview: false,
  });

  /* Register Digitisation Simulation State */
  const [selectedTemplateId, setSelectedTemplateId] = useState(
    SAMPLE_REGISTER_TEMPLATES[0].id
  );
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string>("");
  const [isSimulatingScan, setIsSimulatingScan] = useState(false);
  const [draftRows, setDraftRows] = useState<RegisterDraftRow[] | null>(null);
  const [physicalShelfVerified, setPhysicalShelfVerified] = useState(false);

  const pharmacyInventory = useMemo(() => {
    return state.inventory
      .filter((i) => i.pharmacyId === pharmacy.id)
      .filter((item) => {
        const q = search.trim().toLowerCase();
        if (
          q &&
          !item.name.toLowerCase().includes(q) &&
          !item.genericName.toLowerCase().includes(q) &&
          !item.sku.toLowerCase().includes(q)
        ) {
          return false;
        }
        if (stockFilter === "low") {
          return getStockHealthStatus(item) !== "in_stock";
        }
        if (stockFilter === "expiring") {
          return isExpiringSoon(item.expiryDate);
        }
        if (stockFilter === "reserved") {
          return item.reservedStock > 0;
        }
        return true;
      });
  }, [state.inventory, pharmacy.id, search, stockFilter]);

  const startSampleExtraction = (templateId: string, customFileLabel?: string) => {
    setUploadError("");
    setIsSimulatingScan(true);
    setPhysicalShelfVerified(false);
    const tpl =
      SAMPLE_REGISTER_TEMPLATES.find((t) => t.id === templateId) ??
      SAMPLE_REGISTER_TEMPLATES[0];
    setUploadedFileName(customFileLabel ?? tpl.sourceLabel);

    window.setTimeout(() => {
      setDraftRows(tpl.rows.map((r) => ({ ...r })));
      setIsSimulatingScan(false);
    }, 650);
  };

  const handleLocalFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      setUploadError(
        "Unsupported file format. Select a JPG, PNG, or WebP register photograph."
      );
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("File exceeds 5 MB limit. Choose a smaller register image.");
      return;
    }
    startSampleExtraction(
      selectedTemplateId,
      `${file.name} (Processed locally — simulated extraction)`
    );
  };

  const openAdjustModal = (item: Medicine) => {
    setAdjustTarget(item);
    setDeltaQty(10);
    setEditPrice(item.price);
    setEditThreshold(item.lowStockThreshold);
    setEditExpiry(item.expiryDate);
    setAdjustReason("Physical shelf count & supplier batch update");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge={<StatusBadge tone="teal">Inventory & Digitisation</StatusBadge>}
        title="Digital Medicine Inventory"
        subtitle={`Maintaining synchronized Available, Reserved, and Physical stock for ${pharmacy.name}.`}
        actions={
          <>
            <SecondaryButton
              size="sm"
              onClick={() =>
                setActiveTab(
                  activeTab === "catalogue" ? "digitize" : "catalogue"
                )
              }
            >
              <FileScan className="w-4 h-4" aria-hidden="true" />
              {activeTab === "catalogue"
                ? "Register Digitisation AI"
                : "Back to Inventory Table"}
            </SecondaryButton>
            <PrimaryButton size="sm" onClick={() => setAddOpen(true)}>
              <Plus className="w-4 h-4" aria-hidden="true" />
              Add Medicine
            </PrimaryButton>
          </>
        }
      />

      {/* Mode Switcher Tabs */}
      <div
        role="tablist"
        aria-label="Inventory management views"
        className="inline-flex rounded-[12px] bg-white border border-[var(--border-default)] p-1 gap-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "catalogue"}
          onClick={() => setActiveTab("catalogue")}
          className={`px-4 py-2 rounded-[9px] text-xs sm:text-sm font-bold transition-colors ${
            activeTab === "catalogue"
              ? "bg-[var(--color-primary)] text-white"
              : "text-[var(--color-heading)] hover:bg-[var(--neutral-100)]"
          }`}
        >
          Digital Shelf ({state.inventory.filter((i) => i.pharmacyId === pharmacy.id).length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "digitize"}
          onClick={() => setActiveTab("digitize")}
          className={`px-4 py-2 rounded-[9px] text-xs sm:text-sm font-bold transition-colors ${
            activeTab === "digitize"
              ? "bg-[var(--color-primary)] text-white"
              : "text-[var(--color-heading)] hover:bg-[var(--neutral-100)]"
          }`}
        >
          Physical Register Digitisation (Simulated AI)
        </button>
      </div>

      {activeTab === "catalogue" ? (
        <div className="bg-white rounded-[16px] border border-[var(--border-default)] p-5 sm:p-6 shadow-[var(--shadow-xs)] space-y-5">
          {/* Search & Filters */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="flex-1 max-w-md">
              <SearchInput
                id="inv-search"
                label="Search Pharmacy Inventory (Name, Generic, SKU)"
                value={search}
                onChange={setSearch}
                placeholder="Filter by Napa, Omeprazole, or SKU 89411…"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "all", label: "All Items" },
                  { id: "low", label: "Low / Out of Stock" },
                  { id: "reserved", label: "Has Reserved Pickup" },
                  { id: "expiring", label: "Expiring ≤ 90 Days" },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStockFilter(f.id)}
                  className={`px-3 py-2 rounded-[9px] text-xs font-semibold border transition-colors ${
                    stockFilter === f.id
                      ? "bg-[var(--surface-tinted)] text-[var(--color-primary)] border-[#B5DDD6]"
                      : "bg-white text-[var(--color-heading)] border-[var(--border-default)] hover:bg-[var(--neutral-50)]"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {pharmacyInventory.length === 0 ? (
            <EmptyState
              icon={<Package className="w-5 h-5" aria-hidden="true" />}
              title="No matching digital stock records"
              description={
                pharmacy.inventoryMode === "manual_transition"
                  ? "This pharmacy is still on paper stock registers. Switch to the 'Physical Register Digitisation' tab to extract and activate digital inventory!"
                  : "Adjust your search or filter, or add a new medicine record."
              }
              action={
                pharmacy.inventoryMode === "manual_transition" ? (
                  <PrimaryButton
                    size="sm"
                    onClick={() => setActiveTab("digitize")}
                  >
                    Digitize Sample Stock Register
                  </PrimaryButton>
                ) : (
                  <SecondaryButton
                    size="sm"
                    onClick={() => {
                      setSearch("");
                      setStockFilter("all");
                    }}
                  >
                    Reset Filters
                  </SecondaryButton>
                )
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[780px] text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-strong)] text-[var(--color-muted)] text-xs uppercase tracking-wider">
                    <th className="py-3 pr-4 font-bold">Medicine & Generic</th>
                    <th className="py-3 px-3 font-bold">SKU / Batch</th>
                    <th className="py-3 px-3 font-bold text-right">Price</th>
                    <th className="py-3 px-3 font-bold text-right">Available</th>
                    <th className="py-3 px-3 font-bold text-right">Reserved</th>
                    <th className="py-3 px-3 font-bold text-right">Physical</th>
                    <th className="py-3 px-3 font-bold">Status & Expiry</th>
                    <th className="py-3 pl-3 font-bold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-default)]">
                  {pharmacyInventory.map((item) => {
                    const status = getStockHealthStatus(item);
                    const expSoon = isExpiringSoon(item.expiryDate);

                    return (
                      <tr key={item.id} className="hover:bg-[var(--neutral-50)]">
                        <td className="py-3.5 pr-4">
                          <p className="font-bold text-[var(--color-heading)]">
                            {item.name}
                          </p>
                          <p className="text-xs text-[var(--color-muted)]">
                            {item.genericName} · {item.packLabel}
                          </p>
                        </td>
                        <td className="py-3.5 px-3 tabular-nums whitespace-nowrap">
                          <p className="font-medium text-[var(--color-heading)] whitespace-nowrap">
                            {item.sku}
                          </p>
                          <p className="text-xs text-[var(--color-muted)] whitespace-nowrap">
                            Batch {item.batchNumber}
                          </p>
                        </td>
                        <td className="py-3.5 px-3 text-right font-semibold text-[var(--color-heading)] tabular-nums whitespace-nowrap">
                          {formatBDT(item.price)}
                        </td>
                        <td className="py-3.5 px-3 text-right font-extrabold text-[var(--color-primary)] tabular-nums whitespace-nowrap">
                          {item.availableStock}
                        </td>
                        <td className="py-3.5 px-3 text-right font-bold text-[var(--status-warning-fg)] tabular-nums whitespace-nowrap">
                          {item.reservedStock}
                        </td>
                        <td className="py-3.5 px-3 text-right font-bold text-[var(--color-heading)] tabular-nums whitespace-nowrap">
                          {item.physicalStock}
                        </td>
                        <td className="py-3.5 px-3 space-y-1 whitespace-nowrap">
                          <div>
                            {status === "in_stock" ? (
                              <StatusBadge tone="success">In Stock</StatusBadge>
                            ) : status === "low_stock" ? (
                              <StatusBadge tone="warning">
                                Low (≤{item.lowStockThreshold})
                              </StatusBadge>
                            ) : (
                              <StatusBadge tone="danger">Out of Stock</StatusBadge>
                            )}
                          </div>
                          <p
                            className={`text-[11px] tabular-nums whitespace-nowrap ${
                              expSoon
                                ? "font-bold text-[var(--status-warning-fg)]"
                                : "text-[var(--color-muted)]"
                            }`}
                          >
                            Exp: {item.expiryDate}
                            {expSoon ? " (≤90d)" : ""}
                          </p>
                        </td>
                        <td className="py-3.5 pl-3 text-right whitespace-nowrap">
                          <SecondaryButton
                            size="sm"
                            onClick={() => openAdjustModal(item)}
                          >
                            <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                            Adjust / Edit
                          </SecondaryButton>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        /* TAB 2: PHYSICAL STOCK-REGISTER DIGITISATION SIMULATION */
        <div className="bg-white rounded-[16px] border border-[var(--border-strong)] p-5 sm:p-6 shadow-[var(--shadow-xs)] space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[var(--border-default)] pb-5">
            <div className="space-y-1.5 max-w-2xl">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg sm:text-xl font-bold text-[var(--color-heading)]">
                  Photograph-Based Stock Register Digitisation
                </h2>
                <StatusBadge tone="info">
                  Simulated Extraction — Demo Data
                </StatusBadge>
              </div>
              <p className="text-sm text-[var(--color-body)]">
                Helps neighbourhood pharmacies convert handwritten stock ledgers
                and distributor sheets into structured draft records. Unclear
                lines are flagged for human review — never guessed — and staff
                must physically verify current shelf stock before activation.
              </p>
            </div>
          </div>

          {/* Step 1: Select Sample Sheet or Upload Local Register Photo */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">
                Option A · Test Instantly with a Sample Register Sheet
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {SAMPLE_REGISTER_TEMPLATES.map((tpl) => (
                  <div
                    key={tpl.id}
                    className={`rounded-[12px] border p-4 flex flex-col justify-between gap-3 ${
                      selectedTemplateId === tpl.id
                        ? "border-[var(--color-primary)] bg-[var(--surface-subtle)]"
                        : "border-[var(--border-default)] bg-white"
                    }`}
                  >
                    <div>
                      <p className="text-sm font-bold text-[var(--color-heading)]">
                        {tpl.label}
                      </p>
                      <p className="mt-1 text-xs text-[var(--color-body)]">
                        {tpl.description}
                      </p>
                    </div>
                    <PrimaryButton
                      size="sm"
                      onClick={() => {
                        setSelectedTemplateId(tpl.id);
                        startSampleExtraction(tpl.id);
                      }}
                    >
                      Extract Sample Rows
                    </PrimaryButton>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">
                Option B · Select a Local Image File (Never Sent to Server)
              </p>
              <label
                htmlFor="register-photo-upload"
                className="flex flex-col items-center justify-center rounded-[12px] border-2 border-dashed border-[var(--border-strong)] bg-[var(--neutral-50)] hover:bg-[var(--surface-tinted)]/50 p-6 text-center cursor-pointer transition-colors"
              >
                <Upload
                  className="w-6 h-6 text-[var(--color-primary)] mb-2"
                  aria-hidden="true"
                />
                <span className="text-sm font-bold text-[var(--color-heading)]">
                  Choose Register Photo (JPG / PNG / WebP, ≤5 MB)
                </span>
                <span className="mt-1 text-xs text-[var(--color-muted)]">
                  Validated locally in browser; triggers sample draft review
                </span>
                <input
                  id="register-photo-upload"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleLocalFileChange}
                  className="sr-only"
                />
              </label>
              {uploadError ? (
                <p
                  role="alert"
                  className="text-xs font-semibold text-[var(--status-danger-fg)]"
                >
                  {uploadError}
                </p>
              ) : null}
            </div>
          </div>

          {/* Step 2: Simulated Processing or Draft Review Table */}
          {isSimulatingScan ? (
            <div className="rounded-[14px] border border-[var(--border-default)] bg-[var(--surface-subtle)] p-8 text-center space-y-2">
              <p className="text-base font-bold text-[var(--color-heading)]">
                Simulating register layout parsing…
              </p>
              <p className="text-xs text-[var(--color-body)]">
                Preparing editable draft rows and flagging smudged handwriting
                for pharmacist review (no live OCR/AI API called).
              </p>
            </div>
          ) : draftRows ? (
            <div className="space-y-5 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-[12px] bg-[var(--neutral-50)] border border-[var(--border-default)] px-4 py-3">
                <div className="text-xs sm:text-sm">
                  <span className="font-bold text-[var(--color-heading)]">
                    Draft Source:
                  </span>{" "}
                  <span className="text-[var(--color-body)]">
                    {uploadedFileName}
                  </span>
                </div>
                <TextButton
                  onClick={() => {
                    setDraftRows(null);
                    setUploadedFileName(null);
                  }}
                >
                  Discard Draft
                </TextButton>
              </div>

              <div className="space-y-3">
                {draftRows.map((row, index) => (
                  <div
                    key={row.id}
                    className={`rounded-[14px] border p-4 space-y-3 ${
                      row.legibility === "needs_review" && !row.verifiedByStaff
                        ? "border-[var(--status-warning-border)] bg-[#FFFDF6]"
                        : "border-[var(--border-default)] bg-white"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-mono text-[var(--color-muted)]">
                        Register Line {index + 1}: &ldquo;{row.rawRegisterEntry}&rdquo;
                      </p>
                      <div className="flex items-center gap-2">
                        {row.legibility === "needs_review" ? (
                          row.verifiedByStaff ? (
                            <StatusBadge tone="success">
                              Ambiguity Verified by Staff
                            </StatusBadge>
                          ) : (
                            <StatusBadge
                              tone="warning"
                              icon={
                                <AlertTriangle
                                  className="w-3.5 h-3.5 shrink-0"
                                  aria-hidden="true"
                                />
                              }
                            >
                              Flagged · Needs Human Review
                            </StatusBadge>
                          )
                        ) : (
                          <StatusBadge tone="teal">Legible Draft</StatusBadge>
                        )}
                        <button
                          type="button"
                          aria-label={`Remove extracted row ${row.name}`}
                          onClick={() =>
                            setDraftRows((prev) =>
                              prev ? prev.filter((r) => r.id !== row.id) : null
                            )
                          }
                          className="p-1.5 rounded-lg text-[var(--color-muted)] hover:text-[var(--status-danger-fg)] hover:bg-[var(--status-danger-bg)]"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {row.flagReason ? (
                      <div className="rounded-lg bg-[var(--status-warning-bg)] border border-[var(--status-warning-border)] px-3 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[var(--status-warning-fg)]">
                        <span>
                          <strong>Review Required:</strong> {row.flagReason}
                        </span>
                        <label className="inline-flex items-center gap-2 font-bold cursor-pointer shrink-0">
                          <input
                            type="checkbox"
                            checked={row.verifiedByStaff}
                            onChange={(e) =>
                              setDraftRows((prev) =>
                                prev
                                  ? prev.map((r) =>
                                      r.id === row.id
                                        ? {
                                            ...r,
                                            verifiedByStaff: e.target.checked,
                                          }
                                        : r
                                    )
                                  : null
                              )
                            }
                            className="w-4 h-4 accent-[var(--color-primary)]"
                          />
                          Mark Row Checked
                        </label>
                      </div>
                    ) : null}

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                      <FormField id={`drf-name-${row.id}`} label="Medicine Name">
                        <input
                          id={`drf-name-${row.id}`}
                          type="text"
                          value={row.name}
                          onChange={(e) =>
                            setDraftRows((prev) =>
                              prev
                                ? prev.map((r) =>
                                    r.id === row.id
                                      ? { ...r, name: e.target.value }
                                      : r
                                  )
                                : null
                            )
                          }
                          className="w-full h-9 px-3 rounded-lg border border-[var(--border-strong)] text-xs font-semibold"
                        />
                      </FormField>

                      <FormField id={`drf-gen-${row.id}`} label="Generic Name">
                        <input
                          id={`drf-gen-${row.id}`}
                          type="text"
                          value={row.genericName}
                          onChange={(e) =>
                            setDraftRows((prev) =>
                              prev
                                ? prev.map((r) =>
                                    r.id === row.id
                                      ? { ...r, genericName: e.target.value }
                                      : r
                                  )
                                : null
                            )
                          }
                          className="w-full h-9 px-3 rounded-lg border border-[var(--border-strong)] text-xs"
                        />
                      </FormField>

                      <FormField id={`drf-qty-${row.id}`} label="Verified Packs">
                        <input
                          id={`drf-qty-${row.id}`}
                          type="number"
                          min={1}
                          value={row.quantity}
                          onChange={(e) =>
                            setDraftRows((prev) =>
                              prev
                                ? prev.map((r) =>
                                    r.id === row.id
                                      ? {
                                          ...r,
                                          quantity:
                                            Number.parseInt(e.target.value, 10) ||
                                            0,
                                        }
                                      : r
                                  )
                                : null
                            )
                          }
                          className="w-full h-9 px-3 rounded-lg border border-[var(--border-strong)] text-xs font-bold tabular-nums"
                        />
                      </FormField>

                      <FormField id={`drf-prc-${row.id}`} label="Price (BDT)">
                        <input
                          id={`drf-prc-${row.id}`}
                          type="number"
                          min={1}
                          value={row.price}
                          onChange={(e) =>
                            setDraftRows((prev) =>
                              prev
                                ? prev.map((r) =>
                                    r.id === row.id
                                      ? {
                                          ...r,
                                          price:
                                            Number.parseFloat(e.target.value) ||
                                            0,
                                        }
                                      : r
                                  )
                                : null
                            )
                          }
                          className="w-full h-9 px-3 rounded-lg border border-[var(--border-strong)] text-xs font-bold tabular-nums"
                        />
                      </FormField>

                      <FormField id={`drf-exp-${row.id}`} label="Expiry Date">
                        <input
                          id={`drf-exp-${row.id}`}
                          type="date"
                          value={row.expiryDate}
                          onChange={(e) =>
                            setDraftRows((prev) =>
                              prev
                                ? prev.map((r) =>
                                    r.id === row.id
                                      ? { ...r, expiryDate: e.target.value }
                                      : r
                                  )
                                : null
                            )
                          }
                          className="w-full h-9 px-3 rounded-lg border border-[var(--border-strong)] text-xs tabular-nums"
                        />
                      </FormField>
                    </div>
                  </div>
                ))}
              </div>

              {/* Mandatory Physical Verification Safeguard */}
              <div className="rounded-[14px] bg-[var(--surface-subtle)] border border-[#BBE0D8] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <label className="flex items-start gap-3 cursor-pointer text-xs sm:text-sm text-[var(--color-heading)]">
                  <input
                    type="checkbox"
                    checked={physicalShelfVerified}
                    onChange={(e) => setPhysicalShelfVerified(e.target.checked)}
                    className="w-4 h-4 mt-0.5 accent-[var(--color-primary)] shrink-0"
                  />
                  <span>
                    <strong>Mandatory Pharmacist Safeguard:</strong> A photo of
                    an old register is not proof of current stock. I confirm our
                    staff physically counted current shelf stock and resolved
                    every flagged row before activating these items for customer
                    search.
                  </span>
                </label>

                <div className="flex items-center gap-2.5 shrink-0">
                  <SecondaryButton
                    size="sm"
                    onClick={() => {
                      setDraftRows(null);
                      setUploadedFileName(null);
                    }}
                  >
                    Discard
                  </SecondaryButton>
                  <PrimaryButton
                    size="sm"
                    onClick={() => {
                      const res = approveRegisterDigitisation({
                        pharmacyId: pharmacy.id,
                        rows: draftRows,
                        physicalShelfVerified,
                        actor: pharmacy.responsiblePharmacist,
                      });
                      if (res.ok) {
                        setDraftRows(null);
                        setUploadedFileName(null);
                        setActiveTab("catalogue");
                      }
                    }}
                  >
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    Approve & Update Inventory
                  </PrimaryButton>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      )}

      {/* Adjust / Edit Medicine Modal */}
      {adjustTarget ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0C2A32]/55 overscroll-contain"
          role="dialog"
          aria-modal="true"
          aria-labelledby="adjust-modal-title"
        >
          <div className="w-full max-w-lg bg-white rounded-[16px] border border-[var(--border-default)] shadow-[var(--shadow-md)] p-6 space-y-4">
            <h2
              id="adjust-modal-title"
              className="text-lg font-bold text-[var(--color-heading)]"
            >
              Adjust Stock & Details — {adjustTarget.name}
            </h2>
            <p className="text-xs text-[var(--color-muted)]">
              Current Stock: Available{" "}
              <strong>{adjustTarget.availableStock}</strong> · Reserved{" "}
              <strong>{adjustTarget.reservedStock}</strong> · Physical{" "}
              <strong>{adjustTarget.physicalStock}</strong>
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                id="adj-delta"
                label="Available Stock Change (+ / -)"
                hint={`Resulting available: ${Math.max(
                  0,
                  adjustTarget.availableStock + deltaQty
                )}`}
              >
                <input
                  id="adj-delta"
                  type="number"
                  value={deltaQty}
                  onChange={(e) =>
                    setDeltaQty(Number.parseInt(e.target.value, 10) || 0)
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[var(--border-strong)] text-sm font-bold tabular-nums"
                />
              </FormField>

              <FormField id="adj-price" label="Illustrative Price (BDT)">
                <input
                  id="adj-price"
                  type="number"
                  min={1}
                  value={editPrice}
                  onChange={(e) =>
                    setEditPrice(Number.parseFloat(e.target.value) || 0)
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[var(--border-strong)] text-sm font-bold tabular-nums"
                />
              </FormField>

              <FormField id="adj-threshold" label="Low-Stock Alert Threshold">
                <input
                  id="adj-threshold"
                  type="number"
                  min={0}
                  value={editThreshold}
                  onChange={(e) =>
                    setEditThreshold(Number.parseInt(e.target.value, 10) || 0)
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[var(--border-strong)] text-sm tabular-nums"
                />
              </FormField>

              <FormField id="adj-expiry" label="Batch Expiry Date">
                <input
                  id="adj-expiry"
                  type="date"
                  value={editExpiry}
                  onChange={(e) => setEditExpiry(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[var(--border-strong)] text-sm tabular-nums"
                />
              </FormField>
            </div>

            <FormField id="adj-reason" label="Audit Reason">
              <input
                id="adj-reason"
                type="text"
                value={adjustReason}
                onChange={(e) => setAdjustReason(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[var(--border-strong)] text-sm"
              />
            </FormField>

            <div className="pt-2 flex justify-end gap-2.5">
              <SecondaryButton size="sm" onClick={() => setAdjustTarget(null)}>
                Cancel
              </SecondaryButton>
              <PrimaryButton
                size="sm"
                onClick={() => {
                  const res = adjustStock({
                    inventoryId: adjustTarget.id,
                    deltaAvailable: deltaQty,
                    newPrice: editPrice,
                    newLowStockThreshold: editThreshold,
                    newExpiryDate: editExpiry,
                    actor: pharmacy.responsiblePharmacist,
                    reason: adjustReason,
                  });
                  if (res.ok) setAdjustTarget(null);
                }}
              >
                Save Inventory Update
              </PrimaryButton>
            </div>
          </div>
        </div>
      ) : null}

      {/* Add Medicine Modal */}
      {addOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0C2A32]/55 overscroll-contain"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-med-title"
        >
          <div className="w-full max-w-lg bg-white rounded-[16px] border border-[var(--border-default)] shadow-[var(--shadow-md)] p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <h2
              id="add-med-title"
              className="text-lg font-bold text-[var(--color-heading)]"
            >
              Add Medicine to {pharmacy.name}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <FormField id="new-med-name" label="Brand Name & Strength">
                <input
                  id="new-med-name"
                  type="text"
                  value={newMed.name}
                  onChange={(e) =>
                    setNewMed((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="e.g., Losectil 20mg…"
                  className="w-full h-10 px-3 rounded-lg border border-[var(--border-strong)] text-sm"
                />
              </FormField>

              <FormField id="new-med-gen" label="Generic Name">
                <input
                  id="new-med-gen"
                  type="text"
                  value={newMed.genericName}
                  onChange={(e) =>
                    setNewMed((p) => ({ ...p, genericName: e.target.value }))
                  }
                  placeholder="e.g., Omeprazole…"
                  className="w-full h-10 px-3 rounded-lg border border-[var(--border-strong)] text-sm"
                />
              </FormField>

              <FormField id="new-med-sku" label="Fictional SKU / Barcode">
                <input
                  id="new-med-sku"
                  type="text"
                  value={newMed.sku}
                  onChange={(e) =>
                    setNewMed((p) => ({ ...p, sku: e.target.value }))
                  }
                  placeholder="e.g., 894110990112…"
                  className="w-full h-10 px-3 rounded-lg border border-[var(--border-strong)] text-sm tabular-nums"
                />
              </FormField>

              <FormField id="new-med-form" label="Dosage Form">
                <select
                  id="new-med-form"
                  value={newMed.dosageForm}
                  onChange={(e) =>
                    setNewMed((p) => ({
                      ...p,
                      dosageForm: e.target.value as DosageForm,
                    }))
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[var(--border-strong)] text-sm"
                >
                  <option value="Tablet">Tablet</option>
                  <option value="Capsule">Capsule</option>
                  <option value="Oral Saline Sachet">Oral Saline Sachet</option>
                  <option value="Syrup">Syrup</option>
                  <option value="Suspension">Suspension</option>
                </select>
              </FormField>

              <FormField id="new-med-qty" label="Initial Verified Stock">
                <input
                  id="new-med-qty"
                  type="number"
                  min={1}
                  value={newMed.availableStock}
                  onChange={(e) =>
                    setNewMed((p) => ({
                      ...p,
                      availableStock: Number.parseInt(e.target.value, 10) || 0,
                    }))
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[var(--border-strong)] text-sm font-bold tabular-nums"
                />
              </FormField>

              <FormField id="new-med-price" label="Illustrative Price (BDT)">
                <input
                  id="new-med-price"
                  type="number"
                  min={1}
                  value={newMed.price}
                  onChange={(e) =>
                    setNewMed((p) => ({
                      ...p,
                      price: Number.parseFloat(e.target.value) || 0,
                    }))
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[var(--border-strong)] text-sm font-bold tabular-nums"
                />
              </FormField>

              <FormField id="new-med-exp" label="Expiry Date">
                <input
                  id="new-med-exp"
                  type="date"
                  value={newMed.expiryDate}
                  onChange={(e) =>
                    setNewMed((p) => ({ ...p, expiryDate: e.target.value }))
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[var(--border-strong)] text-sm tabular-nums"
                />
              </FormField>

              <FormField id="new-med-pack" label="Pack Size Label">
                <input
                  id="new-med-pack"
                  type="text"
                  value={newMed.packLabel}
                  onChange={(e) =>
                    setNewMed((p) => ({ ...p, packLabel: e.target.value }))
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[var(--border-strong)] text-sm"
                />
              </FormField>
            </div>

            <div className="pt-2 flex justify-end gap-2.5">
              <SecondaryButton size="sm" onClick={() => setAddOpen(false)}>
                Cancel
              </SecondaryButton>
              <PrimaryButton
                size="sm"
                onClick={() => {
                  const res = addMedicine({
                    pharmacyId: pharmacy.id,
                    ...newMed,
                    actor: pharmacy.responsiblePharmacist,
                  });
                  if (res.ok) {
                    setAddOpen(false);
                    setNewMed((p) => ({
                      ...p,
                      name: "",
                      genericName: "",
                      sku: "",
                    }));
                  }
                }}
              >
                Add to Verified Inventory
              </PrimaryButton>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function PharmacyInventoryPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-sm text-[var(--color-muted)]">
          Loading pharmacy inventory…
        </div>
      }
    >
      <PharmacyInventoryContent />
    </Suspense>
  );
}
