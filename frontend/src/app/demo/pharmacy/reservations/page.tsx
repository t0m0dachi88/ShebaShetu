"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  ClipboardList,
  HelpCircle,
  PackageCheck,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  DangerButton,
  EmptyState,
  FormField,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  StatusBadge,
} from "@/components/ui/primitives";
import { useDemo } from "@/context/demo-context";
import { formatBDT, formatDateTime } from "@/lib/utils";
import type { ManualStockRequest, Reservation } from "@/types/shebasetu";

export default function PharmacyReservationsPage() {
  const {
    state,
    setActivePharmacy,
    confirmPendingReservation,
    rejectPendingReservation,
    cancelExistingReservation,
    collectConfirmedReservation,
    respondManualCheck,
  } = useDemo();

  const pharmacy =
    state.pharmacies.find((p) => p.id === state.activePharmacyId) ??
    state.pharmacies[0];

  const [statusFilter, setStatusFilter] = useState<
    "all" | "pending" | "confirmed" | "completed" | "closed"
  >("all");
  const [selectedStaff, setSelectedStaff] = useState(
    pharmacy.staffAccounts[0]?.name ?? "Pharmacy Staff"
  );

  useEffect(() => {
    if (!pharmacy.staffAccounts.some((s) => s.name === selectedStaff)) {
      setSelectedStaff(pharmacy.staffAccounts[0]?.name ?? "Pharmacy Staff");
    }
  }, [pharmacy, selectedStaff]);

  /* Reject Dialog State */
  const [rejectTarget, setRejectTarget] = useState<Reservation | null>(null);
  const [rejectReason, setRejectReason] = useState(
    "Physical shelf batch could not be verified for pickup today."
  );

  /* Manual Stock Check Response Modal State */
  const [manualReplyTarget, setManualReplyTarget] =
    useState<ManualStockRequest | null>(null);
  const [replyQty, setReplyQty] = useState<number>(6);
  const [replyPrice, setReplyPrice] = useState<number>(25);
  const [replyNote, setReplyNote] = useState(
    "Checked shelf physically — available for customer reservation."
  );

  const pharmacyReservations = useMemo(() => {
    return state.reservations
      .filter((r) => r.pharmacyId === pharmacy.id)
      .filter((r) => {
        if (statusFilter === "pending") return r.status === "pending";
        if (statusFilter === "confirmed") return r.status === "confirmed";
        if (statusFilter === "completed") return r.status === "collected";
        if (statusFilter === "closed")
          return (
            r.status === "rejected" ||
            r.status === "cancelled" ||
            r.status === "failed"
          );
        return true;
      });
  }, [state.reservations, pharmacy.id, statusFilter]);

  const pharmacyManualRequests = state.manualRequests.filter(
    (m) => m.pharmacyId === pharmacy.id
  );

  const otherPharmacyPendingCount =
    state.reservations.filter(
      (r) => r.pharmacyId !== pharmacy.id && r.status === "pending"
    ).length +
    state.manualRequests.filter(
      (m) => m.pharmacyId !== pharmacy.id && m.status === "pending"
    ).length;

  const otherPendingPharmacy = state.pharmacies.find(
    (p) =>
      p.id !== pharmacy.id &&
      (state.reservations.some(
        (r) => r.pharmacyId === p.id && r.status === "pending"
      ) ||
        state.manualRequests.some(
          (m) => m.pharmacyId === p.id && m.status === "pending"
        ))
  );

  const openManualReply = (req: ManualStockRequest) => {
    const cat = state.catalogue.find((c) => c.id === req.medicineId);
    setManualReplyTarget(req);
    setReplyQty(Math.max(req.requestedQuantity, 6));
    setReplyPrice(cat?.indicativePriceBDT ?? 30);
    setReplyNote("Checked physical shelf — available if reserved promptly.");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge={<StatusBadge tone="teal">Reservations & Shelf Checks</StatusBadge>}
        title="Customer Reservation Queue"
        subtitle={`Confirm pending orders to reserve shelf stock, finalize in-person pickups, or answer manual stock checks for ${pharmacy.name}.`}
        actions={
          <div className="flex items-center gap-2">
            <label
              htmlFor="res-staff-select"
              className="text-xs font-semibold text-[var(--color-muted)]"
            >
              Acting Staff:
            </label>
            <select
              id="res-staff-select"
              value={selectedStaff}
              onChange={(e) => setSelectedStaff(e.target.value)}
              className="h-9 px-3 rounded-lg border border-[var(--border-strong)] text-xs font-bold"
            >
              {pharmacy.staffAccounts.map((st) => (
                <option key={st.id} value={st.name}>
                  {st.name}
                </option>
              ))}
            </select>
          </div>
        }
      />

      {/* Helpful Cross-Workspace Switcher Notice if judge queued an item at another sample pharmacy */}
      {otherPharmacyPendingCount > 0 && otherPendingPharmacy ? (
        <div className="rounded-[12px] bg-[var(--surface-subtle)] border border-[#BFE0DA] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-[var(--color-heading)]">
            <strong>{otherPharmacyPendingCount} pending request(s)</strong> are
            waiting in <strong>{otherPendingPharmacy.name}</strong> (such as
            manual shelf checks).
          </p>
          <SecondaryButton
            size="sm"
            onClick={() => setActivePharmacy(otherPendingPharmacy.id)}
          >
            Switch to {otherPendingPharmacy.name}
          </SecondaryButton>
        </div>
      ) : null}

      {/* SECTION 1: Manual Stock Confirmation & SmartRequest Queue */}
      <section className="bg-white rounded-[16px] border border-[var(--border-default)] p-5 sm:p-6 shadow-[var(--shadow-xs)] space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <HelpCircle
              className="w-5 h-5 text-[var(--color-primary)]"
              aria-hidden="true"
            />
            <h2 className="text-base sm:text-lg font-bold text-[var(--color-heading)]">
              Manual Shelf Checks & SmartRequests ({pharmacyManualRequests.length})
            </h2>
          </div>
          <span className="text-xs text-[var(--color-muted)]">
            Confirms availability only — does not reserve stock
          </span>
        </div>

        {pharmacyManualRequests.length === 0 ? (
          <p className="text-xs sm:text-sm text-[var(--color-muted)] bg-[var(--neutral-50)] rounded-[10px] p-4 border border-[var(--border-default)]">
            No manual stock confirmation requests for {pharmacy.name}. (Tip:
            Switch workspace to <strong>Janata Mayer Doa Pharmacy</strong> or
            send a manual check from the Customer Demo.)
          </p>
        ) : (
          <div className="space-y-3">
            {pharmacyManualRequests.map((req) => (
              <div
                key={req.id}
                className="rounded-[12px] border border-[var(--border-default)] p-4 bg-[var(--neutral-50)]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-[var(--color-primary)] tabular-nums whitespace-nowrap shrink-0">
                      {req.id}
                    </span>
                    <StatusBadge
                      tone={
                        req.status === "pending"
                          ? "warning"
                          : req.status === "available_confirmed"
                          ? "success"
                          : "danger"
                      }
                    >
                      {req.status === "pending"
                        ? "Pending Shelf Check"
                        : req.status === "available_confirmed"
                        ? `Confirmed (${req.confirmedAvailableQty} avail.)`
                        : "Reported Unavailable"}
                    </StatusBadge>
                  </div>
                  <p className="text-sm font-bold text-[var(--color-heading)] mt-1">
                    {req.requestedQuantity} × {req.medicineName} ({req.packLabel})
                  </p>
                  <p className="text-xs text-[var(--color-muted)]">
                    Customer: {req.customerName} · {formatDateTime(req.createdAt)}
                  </p>
                </div>

                {req.status === "pending" ? (
                  <div className="flex items-center gap-2 shrink-0">
                    <PrimaryButton
                      size="sm"
                      onClick={() => openManualReply(req)}
                    >
                      Confirm Shelf Stock
                    </PrimaryButton>
                    <DangerButton
                      size="sm"
                      onClick={() =>
                        respondManualCheck({
                          requestId: req.id,
                          available: false,
                          staffName: selectedStaff,
                        })
                      }
                    >
                      Unavailable
                    </DangerButton>
                  </div>
                ) : (
                  <span className="text-xs text-[var(--color-muted)]">
                    Answered by {req.confirmedByStaff}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* SECTION 2: Reservation Queue */}
      <section className="bg-white rounded-[16px] border border-[var(--border-strong)] p-5 sm:p-6 shadow-[var(--shadow-xs)] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ClipboardList
              className="w-5 h-5 text-[var(--color-primary)]"
              aria-hidden="true"
            />
            <h2 className="text-base sm:text-lg font-bold text-[var(--color-heading)]">
              In-Person Pickup Reservations
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "all", label: "All" },
                { id: "pending", label: "Pending" },
                { id: "confirmed", label: "Confirmed (Reserved)" },
                { id: "completed", label: "Collected" },
                { id: "closed", label: "Rejected / Closed" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-[9px] text-xs font-semibold border transition-colors ${
                  statusFilter === tab.id
                    ? "bg-[var(--color-primary)] text-white border-[var(--color-primary)]"
                    : "bg-white text-[var(--color-heading)] border-[var(--border-default)] hover:bg-[var(--neutral-50)]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {pharmacyReservations.length === 0 ? (
          <EmptyState
            title="No reservations in this filter"
            description="Switch filter tabs or create a reservation from the Customer Demo."
            action={
              <SecondaryButton size="sm" onClick={() => setStatusFilter("all")}>
                Show All Reservations
              </SecondaryButton>
            }
          />
        ) : (
          <div className="space-y-3.5">
            {pharmacyReservations.map((res) => {
              const invItem = state.inventory.find(
                (i) =>
                  i.pharmacyId === pharmacy.id &&
                  i.medicineId === res.medicineId
              );
              const currentAvail = invItem?.availableStock ?? 0;
              const insufficientForPending =
                res.status === "pending" &&
                invItem !== undefined &&
                currentAvail < res.quantity;

              return (
                <div
                  key={res.id}
                  className="rounded-[14px] border border-[var(--border-default)] p-4 sm:p-5 bg-[var(--neutral-50)]/50 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-[var(--color-primary)] tabular-nums whitespace-nowrap shrink-0">
                          {res.id}
                        </span>
                        <span
                          aria-hidden="true"
                          className="text-xs text-[var(--color-muted)]"
                        >
                          ·
                        </span>
                        <span className="text-xs font-bold text-[var(--color-primary)] tabular-nums whitespace-nowrap shrink-0">
                          Pickup Code {res.pickupCode}
                        </span>
                        {res.requiresPrescriptionReview ? (
                          <StatusBadge
                            tone="warning"
                            icon={
                              <ShieldAlert
                                className="w-3.5 h-3.5 shrink-0"
                                aria-hidden="true"
                              />
                            }
                          >
                            Verify Prescription at Counter
                          </StatusBadge>
                        ) : null}
                      </div>
                      <h3 className="text-base font-bold text-[var(--color-heading)] mt-1">
                        {res.quantity} × {res.medicineName} ({res.packLabel})
                      </h3>
                      <p className="text-xs text-[var(--color-muted)]">
                        Customer: <strong>{res.customerName}</strong> (
                        {res.customerPhoneMasked}) · Direct counter total:{" "}
                        <strong className="text-[var(--color-heading)] tabular-nums">
                          {formatBDT(res.totalAmount)}
                        </strong>
                      </p>
                    </div>

                    <div className="flex flex-col sm:items-end gap-1">
                      {res.status === "pending" ? (
                        <StatusBadge tone="warning">
                          Pending Confirmation
                        </StatusBadge>
                      ) : res.status === "confirmed" ? (
                        <StatusBadge tone="success">
                          Confirmed · {res.quantity} Reserved
                        </StatusBadge>
                      ) : res.status === "collected" ? (
                        <StatusBadge tone="teal">
                          Collected & Paid In Person
                        </StatusBadge>
                      ) : res.status === "rejected" ? (
                        <StatusBadge tone="danger">Rejected</StatusBadge>
                      ) : res.status === "failed" ? (
                        <StatusBadge tone="neutral">
                          Closed · Not Collected
                        </StatusBadge>
                      ) : (
                        <StatusBadge tone="neutral">Cancelled</StatusBadge>
                      )}
                      {invItem ? (
                        <span className="text-[11px] text-[var(--color-muted)] tabular-nums">
                          Shelf now: Avail {invItem.availableStock} · Res{" "}
                          {invItem.reservedStock} · Phys {invItem.physicalStock}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  {/* Operational Controls by Status */}
                  <div className="pt-3 border-t border-[var(--border-default)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <span className="text-xs text-[var(--color-muted)]">
                      Requested {formatDateTime(res.createdAt)}
                    </span>

                    {res.status === "pending" ? (
                      <div className="flex flex-wrap items-center gap-2">
                        {insufficientForPending ? (
                          <span className="text-xs font-semibold text-[var(--status-danger-fg)] mr-2">
                            Insufficient stock ({currentAvail} avail vs{" "}
                            {res.quantity} requested)
                          </span>
                        ) : null}
                        <PrimaryButton
                          size="sm"
                          disabled={insufficientForPending}
                          onClick={() =>
                            confirmPendingReservation(res.id, selectedStaff)
                          }
                        >
                          <CheckCircle2
                            className="w-4 h-4"
                            aria-hidden="true"
                          />
                          Confirm & Reserve Stock
                        </PrimaryButton>
                        <DangerButton
                          size="sm"
                          onClick={() => setRejectTarget(res)}
                        >
                          <XCircle className="w-4 h-4" aria-hidden="true" />
                          Reject
                        </DangerButton>
                      </div>
                    ) : res.status === "confirmed" ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <PrimaryButton
                          size="sm"
                          onClick={() =>
                            collectConfirmedReservation(res.id, selectedStaff)
                          }
                        >
                          <PackageCheck
                            className="w-4 h-4"
                            aria-hidden="true"
                          />
                          Mark Collected & Paid
                        </PrimaryButton>
                        <SecondaryButton
                          size="sm"
                          onClick={() =>
                            cancelExistingReservation(res.id, "pharmacy", true)
                          }
                        >
                          Mark Uncollected (Release Stock)
                        </SecondaryButton>
                      </div>
                    ) : (
                      <span className="text-xs font-medium text-[var(--color-body)]">
                        Lifecycle complete — stock state synchronized
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Reject Reservation Modal */}
      <ConfirmDialog
        open={Boolean(rejectTarget)}
        title={
          rejectTarget
            ? `Reject Pending Reservation ${rejectTarget.id}?`
            : "Reject Reservation?"
        }
        description="Rejecting a pending request notifies the customer and leaves Available, Reserved, and Physical stock completely unchanged."
        confirmLabel="Reject Request"
        cancelLabel="Go Back"
        tone="danger"
        onConfirm={() => {
          if (rejectTarget) {
            rejectPendingReservation(rejectTarget.id, rejectReason);
          }
        }}
        onClose={() => setRejectTarget(null)}
      >
        <FormField id="reject-reason-input" label="Reason shown to customer">
          <input
            id="reject-reason-input"
            type="text"
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-[var(--border-strong)] text-xs"
          />
        </FormField>
      </ConfirmDialog>

      {/* Manual Shelf Confirmation Modal */}
      <ConfirmDialog
        open={Boolean(manualReplyTarget)}
        title="Confirm Physical Shelf Stock"
        description="Provide verified shelf quantity and unit price. Note: Manual confirmation informs the customer; stock is reserved only when the customer submits and you accept a reservation."
        confirmLabel="Send Manual Confirmation"
        cancelLabel="Cancel"
        onConfirm={() => {
          if (manualReplyTarget) {
            respondManualCheck({
              requestId: manualReplyTarget.id,
              available: true,
              confirmedQty: replyQty,
              confirmedUnitPrice: replyPrice,
              staffName: selectedStaff,
              note: replyNote,
            });
          }
        }}
        onClose={() => setManualReplyTarget(null)}
      >
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <FormField id="man-qty" label="Shelf Packs Counted">
              <input
                id="man-qty"
                type="number"
                min={1}
                value={replyQty}
                onChange={(e) =>
                  setReplyQty(Number.parseInt(e.target.value, 10) || 1)
                }
                className="w-full h-9 px-3 rounded-lg border border-[var(--border-strong)] text-xs font-bold tabular-nums"
              />
            </FormField>
            <FormField id="man-price" label="Unit Price (BDT)">
              <input
                id="man-price"
                type="number"
                min={1}
                value={replyPrice}
                onChange={(e) =>
                  setReplyPrice(Number.parseFloat(e.target.value) || 1)
                }
                className="w-full h-9 px-3 rounded-lg border border-[var(--border-strong)] text-xs font-bold tabular-nums"
              />
            </FormField>
          </div>
          <FormField id="man-note" label="Counter Note">
            <input
              id="man-note"
              type="text"
              value={replyNote}
              onChange={(e) => setReplyNote(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-[var(--border-strong)] text-xs"
            />
          </FormField>
        </div>
      </ConfirmDialog>
    </div>
  );
}
