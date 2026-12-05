"use client";

import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  FileScan,
  Package,
  QrCode,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  EmptyState,
  LinkButton,
  PageHeader,
  PrimaryButton,
  StatCard,
  StatusBadge,
} from "@/components/ui/primitives";
import { useDemo } from "@/context/demo-context";
import { getStockHealthStatus, isExpiringSoon } from "@/lib/business-rules";
import { formatBDT, formatDateTime } from "@/lib/utils";

export default function PharmacyOverviewPage() {
  const { state, confirmPendingReservation } = useDemo();

  const pharmacy =
    state.pharmacies.find((p) => p.id === state.activePharmacyId) ??
    state.pharmacies[0];

  const items = state.inventory.filter((i) => i.pharmacyId === pharmacy.id);
  const reservations = state.reservations.filter(
    (r) => r.pharmacyId === pharmacy.id
  );
  const manualChecks = state.manualRequests.filter(
    (m) => m.pharmacyId === pharmacy.id && m.status === "pending"
  );
  const sales = state.sales.filter((s) => s.pharmacyId === pharmacy.id);
  const audits = state.auditLog.filter((a) => a.pharmacyId === pharmacy.id);

  const totalAvailable = items.reduce((sum, i) => sum + i.availableStock, 0);
  const totalReserved = items.reduce((sum, i) => sum + i.reservedStock, 0);
  const totalPhysical = items.reduce((sum, i) => sum + i.physicalStock, 0);

  const shebaSetuSalesBDT = sales
    .filter((s) => s.channel === "shebasetu_pickup")
    .reduce((sum, s) => sum + s.totalAmount, 0);
  const offlineSalesBDT = sales
    .filter((s) => s.channel !== "shebasetu_pickup")
    .reduce((sum, s) => sum + s.totalAmount, 0);

  const pendingReservations = reservations.filter(
    (r) => r.status === "pending"
  );
  const lowOrExpiringItems = items.filter(
    (i) =>
      getStockHealthStatus(i) !== "in_stock" || isExpiringSoon(i.expiryDate)
  );

  return (
    <div className="space-y-6">
      <PageHeader
        badge={
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge
              tone={pharmacy.verificationStatus === "verified" ? "success" : "warning"}
            >
              {pharmacy.verificationStatus === "verified"
                ? `Verified · ${pharmacy.licenseCode}`
                : "Credentials Under Review"}
            </StatusBadge>
            <StatusBadge tone="teal">
              Onboarding Week {pharmacy.onboardingWeek} of 8
            </StatusBadge>
          </div>
        }
        title={pharmacy.name}
        subtitle={`Responsible Pharmacist: ${pharmacy.responsiblePharmacist} · ${pharmacy.area}`}
        actions={
          <>
            <LinkButton
              href="/pharmacy/inventory?tab=digitize"
              variant="secondary"
              size="sm"
            >
              <FileScan className="w-4 h-4" aria-hidden="true" />
              Digitize Register
            </LinkButton>
            <LinkButton
              href="/pharmacy/sales"
              variant="primary"
              size="sm"
            >
              <QrCode className="w-4 h-4" aria-hidden="true" />
              Record Counter Sale
            </LinkButton>
          </>
        }
      />

      {/* Manual Transition Pharmacy Onboarding Callout */}
      {pharmacy.inventoryMode === "manual_transition" ? (
        <div className="rounded-[14px] bg-[#FFFDF7] border border-[var(--status-warning-border)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-bold text-[var(--color-heading)]">
              Transition Mode: Manual Stock Confirmation Active
            </p>
            <p className="text-xs sm:text-sm text-[var(--color-body)]">
              This pharmacy has not yet activated digital inventory. Answer
              customer shelf checks manually or photograph your physical stock
              register to activate automatic digital discovery.
            </p>
          </div>
          <LinkButton
            href="/pharmacy/inventory?tab=digitize"
            variant="primary"
            size="sm"
          >
            Activate Digital Inventory
          </LinkButton>
        </div>
      ) : null}

      {/* Derived KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Available Stock"
          value={`${totalAvailable} packs`}
          detail={`Open for customer search & counter sale (${items.length} SKUs)`}
          icon={<Package className="w-4 h-4" aria-hidden="true" />}
        />
        <StatCard
          label="Reserved for Pickup"
          value={`${totalReserved} packs`}
          detail={`Physical shelf total: ${totalPhysical} packs (Avail + Res)`}
          tone="mint"
          icon={<ClipboardList className="w-4 h-4" aria-hidden="true" />}
        />
        <StatCard
          label="ShebaSetu Pickup Sales"
          value={formatBDT(shebaSetuSalesBDT)}
          detail="Reported for analytics; does not change the fixed monthly plan"
          icon={<TrendingUp className="w-4 h-4" aria-hidden="true" />}
        />
        <StatCard
          label="Recorded Counter Sales"
          value={formatBDT(offlineSalesBDT)}
          detail="Synchronizes stock and analytics; no per-order fee"
          icon={<QrCode className="w-4 h-4" aria-hidden="true" />}
        />
      </div>

      {/* Action Queues: Pending Reservations + Stock Alerts */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Pending Reservations & Manual Checks */}
        <section className="xl:col-span-7 bg-white rounded-[16px] border border-[var(--border-default)] p-5 sm:p-6 shadow-[var(--shadow-xs)] space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base sm:text-lg font-bold text-[var(--color-heading)]">
              Action Queue ({pendingReservations.length + manualChecks.length})
            </h2>
            <Link
              href="/pharmacy/reservations"
              className="inline-flex items-center gap-1 text-xs font-bold text-[var(--color-primary)] hover:underline"
            >
              Manage All Requests
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          {pendingReservations.length === 0 && manualChecks.length === 0 ? (
            <EmptyState
              icon={<CheckCircle2 className="w-5 h-5" aria-hidden="true" />}
              title="All customer requests processed"
              description="Submit a new reservation or manual stock check from the Customer Demo to watch it appear here immediately."
            />
          ) : (
            <div className="space-y-3">
              {pendingReservations.slice(0, 4).map((res) => (
                <div
                  key={res.id}
                  className="rounded-[12px] border border-[var(--border-default)] p-3.5 bg-[var(--neutral-50)]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-[var(--color-primary)] tabular-nums whitespace-nowrap shrink-0">
                        {res.id}
                      </span>
                      <StatusBadge tone="warning">Pending Reservation</StatusBadge>
                    </div>
                    <p className="text-sm font-bold text-[var(--color-heading)] mt-1">
                      {res.quantity} × {res.medicineName} ({formatBDT(res.totalAmount)})
                    </p>
                    <p className="text-xs text-[var(--color-muted)]">
                      {res.customerName} · Pickup in person
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <PrimaryButton
                      size="sm"
                      onClick={() =>
                        confirmPendingReservation(
                          res.id,
                          pharmacy.staffAccounts[0]?.name
                        )
                      }
                    >
                      Quick Confirm
                    </PrimaryButton>
                    <LinkButton
                      href="/pharmacy/reservations"
                      variant="secondary"
                      size="sm"
                    >
                      Review
                    </LinkButton>
                  </div>
                </div>
              ))}

              {manualChecks.map((mc) => (
                <div
                  key={mc.id}
                  className="rounded-[12px] border border-[var(--status-info-border)] p-3.5 bg-[#F6FBFD] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <StatusBadge tone="info">Manual Shelf Check</StatusBadge>
                    <p className="text-sm font-bold text-[var(--color-heading)] mt-1">
                      {mc.requestedQuantity} × {mc.medicineName}
                    </p>
                    <p className="text-xs text-[var(--color-muted)]">
                      Requested by {mc.customerName}
                    </p>
                  </div>
                  <LinkButton
                    href="/pharmacy/reservations"
                    variant="secondary"
                    size="sm"
                  >
                    Respond Now
                  </LinkButton>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Low-Stock & Expiry Alerts */}
        <section className="xl:col-span-5 bg-white rounded-[16px] border border-[var(--border-default)] p-5 sm:p-6 shadow-[var(--shadow-xs)] space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base sm:text-lg font-bold text-[var(--color-heading)]">
              Low-Stock & Expiry Watch
            </h2>
            <Link
              href="/pharmacy/inventory"
              className="text-xs font-bold text-[var(--color-primary)] hover:underline"
            >
              Open Inventory
            </Link>
          </div>

          {lowOrExpiringItems.length === 0 ? (
            <EmptyState
              title="No urgent stock alerts"
              description="All digital items are currently above threshold and outside the 90-day expiry window."
            />
          ) : (
            <div className="space-y-2.5">
              {lowOrExpiringItems.map((item) => {
                const expSoon = isExpiringSoon(item.expiryDate);
                return (
                  <div
                    key={item.id}
                    className="rounded-[12px] border border-[var(--border-default)] p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[var(--color-heading)] truncate">
                        {item.name}
                      </p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--color-muted)] tabular-nums">
                        <span className="whitespace-nowrap shrink-0">
                          Avail: {item.availableStock}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="whitespace-nowrap shrink-0">
                          Res: {item.reservedStock}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="whitespace-nowrap shrink-0">
                          Exp: {item.expiryDate}
                        </span>
                      </p>
                    </div>
                    {expSoon ? (
                      <StatusBadge tone="warning">Expiring Soon</StatusBadge>
                    ) : (
                      <StatusBadge
                        tone={item.availableStock === 0 ? "danger" : "warning"}
                        icon={
                          <AlertTriangle
                            className="w-3.5 h-3.5 shrink-0"
                            aria-hidden="true"
                          />
                        }
                      >
                        {item.availableStock === 0 ? "Out" : "Low Stock"}
                      </StatusBadge>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <div className="pt-2 border-t border-[var(--border-default)]">
            <Link
              href="/pharmacy/analytics"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-primary)] hover:underline"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              View Simulated AI Restocking Recommendations
            </Link>
          </div>
        </section>
      </div>

      {/* Recent Stock Synchronization Audit Trail */}
      <section className="bg-white rounded-[16px] border border-[var(--border-default)] p-5 sm:p-6 shadow-[var(--shadow-xs)] space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[var(--color-heading)]">
              Recent Automatic Stock Synchronization Audit Log
            </h2>
            <p className="text-xs text-[var(--color-muted)]">
              Every reservation confirmation, cancellation, pickup, counter
              sale, and register approval records an auditable entry.
            </p>
          </div>
          <Link
            href="/pharmacy/sales"
            className="text-xs font-bold text-[var(--color-primary)] hover:underline"
          >
            Sales History
          </Link>
        </div>

        {audits.length === 0 ? (
          <EmptyState
            title="No stock audit entries yet for this pharmacy"
            description="Approve digitized register records or record a counter sale to populate this audit trail."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px] text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[var(--border-default)] text-[var(--color-muted)] text-xs">
                  <th className="py-2.5 pr-4 font-semibold">Medicine</th>
                  <th className="py-2.5 px-3 font-semibold">Action Note</th>
                  <th className="py-2.5 px-3 font-semibold text-right">
                    After (Avail / Res / Phys)
                  </th>
                  <th className="py-2.5 pl-3 font-semibold text-right">
                    Staff & Time
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-default)]">
                {audits.slice(0, 6).map((entry) => (
                  <tr key={entry.id}>
                    <td className="py-3 pr-4 font-bold text-[var(--color-heading)]">
                      {entry.medicineName}
                    </td>
                    <td className="py-3 px-3 text-[var(--color-body)]">
                      {entry.note}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-[var(--color-heading)] tabular-nums whitespace-nowrap">
                      {entry.afterAvailable} / {entry.afterReserved} /{" "}
                      {entry.afterPhysical}
                    </td>
                    <td className="py-3 pl-3 text-right text-xs text-[var(--color-muted)] whitespace-nowrap">
                      {entry.actor} · {formatDateTime(entry.createdAt)}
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
