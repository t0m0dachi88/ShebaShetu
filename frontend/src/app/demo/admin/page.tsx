"use client";

import React, { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Globe2,
  HeartHandshake,
  Package,
  ShieldCheck,
  Store,
} from "lucide-react";
import {
  PageHeader,
  SecondaryButton,
  StatCard,
  StatusBadge,
} from "@/components/ui/primitives";
import { useDemo } from "@/context/demo-context";
import { isDonorInCooldown } from "@/lib/business-rules";
import { formatBDT, formatDateTime } from "@/lib/utils";

export default function AdminOverviewPage() {
  const { state, hydrated, verifyPharmacyCredentials } = useDemo();

  const digitalPharmacyCount = state.pharmacies.filter(
    (p) => p.inventoryMode === "digital"
  ).length;
  const verifiedPharmacyCount = state.pharmacies.filter(
    (p) => p.verificationStatus === "verified"
  ).length;

  const reservationBreakdown = useMemo(() => {
    const counts = {
      Pending: 0,
      Confirmed: 0,
      Collected: 0,
      Rejected: 0,
      "Cancelled/Failed": 0,
    };
    for (const r of state.reservations) {
      if (r.status === "pending") counts.Pending++;
      else if (r.status === "confirmed") counts.Confirmed++;
      else if (r.status === "collected") counts.Collected++;
      else if (r.status === "rejected") counts.Rejected++;
      else counts["Cancelled/Failed"]++;
    }
    return Object.entries(counts).map(([status, count]) => ({ status, count }));
  }, [state.reservations]);

  const subscriptionCounts = useMemo(() => {
    return {
      basic: state.pharmacies.filter((p) => p.subscriptionTier === "basic")
        .length,
      growth: state.pharmacies.filter((p) => p.subscriptionTier === "growth")
        .length,
      premium: state.pharmacies.filter((p) => p.subscriptionTier === "premium")
        .length,
    };
  }, [state.pharmacies]);

  const totalCompletedPickupBDT = state.sales
    .filter((s) => s.channel === "shebasetu_pickup")
    .reduce((sum, s) => sum + s.totalAmount, 0);

  const cooldownDonors = state.bloodDonors.filter((d) =>
    isDonorInCooldown(d)
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <PageHeader
        badge={
          <StatusBadge tone="info">
            Sample / Demo Ecosystem Metrics — Illustrative Only
          </StatusBadge>
        }
        title="ShebaSetu Platform Administration Overview"
        subtitle="Judge-facing oversight across Pharmacy Verification, Catalogue & Digitisation Progress, Subscriptions, Blood Cooldown Monitoring, and SDG 3.8 Pilot Indicators."
      />

      {/* Top Ecosystem KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Demo Pharmacies"
          value={`${digitalPharmacyCount} / ${state.pharmacies.length} Digital`}
          detail={`${verifiedPharmacyCount} licence-verified · ${
            state.pharmacies.length - digitalPharmacyCount
          } in manual transition`}
          icon={<Store className="w-4 h-4" aria-hidden="true" />}
        />
        <StatCard
          label="Total Demo Reservations"
          value={state.reservations.length}
          detail={`${
            state.reservations.filter((r) => r.status === "collected").length
          } collected · ${
            state.reservations.filter((r) => r.status === "confirmed").length
          } currently reserved`}
          tone="mint"
          icon={<ClipboardCheck className="w-4 h-4" aria-hidden="true" />}
        />
        <StatCard
          label="Completed Pickup Volume"
          value={formatBDT(totalCompletedPickupBDT)}
          detail="Illustrative ShebaSetu-generated pharmacy sales"
          icon={<Package className="w-4 h-4" aria-hidden="true" />}
        />
        <StatCard
          label="Consenting Demo Donors"
          value={state.bloodDonors.length}
          detail={`${cooldownDonors.length} in 4-month (120-day) cooldown safeguard`}
          icon={<HeartHandshake className="w-4 h-4" aria-hidden="true" />}
        />
      </div>

      {/* Charts + Subscription & Digitisation Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white rounded-[16px] border border-[var(--border-default)] p-5 sm:p-6 shadow-[var(--shadow-xs)] space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base sm:text-lg font-bold text-[var(--color-heading)]">
              Reservation Lifecycle Distribution (Sample Data)
            </h2>
            <StatusBadge tone="neutral">Live Session State</StatusBadge>
          </div>
          {!hydrated ? (
            <div className="h-64 w-full rounded-[12px] bg-[var(--neutral-50)] border border-[var(--border-default)] flex items-center justify-center text-xs text-[var(--color-muted)]">
              Loading reservation distribution chart…
            </div>
          ) : (
            <div className="h-64 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={reservationBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2EBEA" />
                  <XAxis
                    dataKey="status"
                    tick={{ fontSize: 12, fill: "#4F666C" }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 12, fill: "#4F666C" }}
                  />
                  <Tooltip />
                  <Bar
                    dataKey="count"
                    name="Reservations"
                    fill="#087F78"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="lg:col-span-5 bg-white rounded-[16px] border border-[var(--border-default)] p-5 sm:p-6 shadow-[var(--shadow-xs)] space-y-5">
          <h2 className="text-base sm:text-lg font-bold text-[var(--color-heading)]">
            Subscription Distribution & SDG 3.8 Indicators
          </h2>

          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-[12px] bg-[var(--neutral-50)] border border-[var(--border-default)] p-3">
              <p className="text-xl font-extrabold text-[var(--color-heading)] tabular-nums">
                {subscriptionCounts.basic}
              </p>
              <p className="text-xs text-[var(--color-muted)]">Basic (500)</p>
            </div>
            <div className="rounded-[12px] bg-[var(--neutral-50)] border border-[var(--border-default)] p-3">
              <p className="text-xl font-extrabold text-[var(--color-heading)] tabular-nums">
                {subscriptionCounts.growth}
              </p>
              <p className="text-xs text-[var(--color-muted)]">Growth (750)</p>
            </div>
            <div className="rounded-[12px] bg-[var(--surface-subtle)] border border-[#BFE0DA] p-3">
              <p className="text-xl font-extrabold text-[var(--color-primary)] tabular-nums">
                {subscriptionCounts.premium}
              </p>
              <p className="text-xs text-[var(--color-primary)] font-semibold">
                Premium (1,000)
              </p>
            </div>
          </div>

          <div className="rounded-[12px] bg-[var(--neutral-50)] border border-[var(--border-default)] p-4 space-y-2 text-xs text-[var(--color-body)]">
            <p className="font-bold text-[var(--color-heading)] flex items-center gap-1.5">
              <Globe2
                className="w-4 h-4 text-[var(--color-primary)]"
                aria-hidden="true"
              />
              Honest Pilot Outcome Tracking (SDG 3.8 & 17.17)
            </p>
            <p>
              • Confirmed medicine pickups:{" "}
              <strong>
                {
                  state.reservations.filter((r) => r.status === "collected")
                    .length
                }
              </strong>
            </p>
            <p>
              • Hospital-verified blood requests:{" "}
              <strong>
                {state.bloodRequest.verificationStatus === "Hospital-verified"
                  ? 1
                  : 0}
              </strong>
            </p>
            <p>
              • Facility-confirmed blood fulfillments:{" "}
              <strong>
                {state.bloodRequest.status === "Fulfilled" ? 1 : 0}
              </strong>{" "}
              (registrations alone are never counted as completed donations)
            </p>
          </div>
        </section>
      </div>

      {/* Provider Verification & 2-Month Digitisation Oversight Table */}
      <section className="bg-white rounded-[16px] border border-[var(--border-default)] p-5 sm:p-6 shadow-[var(--shadow-xs)] space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-bold text-[var(--color-heading)] flex items-center gap-2">
            <Building2
              className="w-5 h-5 text-[var(--color-primary)]"
              aria-hidden="true"
            />
            Provider Verification & 2-Month Digitisation Funnel
          </h2>
          <span className="text-xs text-[var(--color-muted)]">
            Illustrative sample pharmacies
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px] text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[var(--border-strong)] text-[var(--color-muted)] text-xs uppercase tracking-wider">
                <th className="py-3 pr-4 font-bold">Pharmacy</th>
                <th className="py-3 px-3 font-bold">Responsible Pharmacist</th>
                <th className="py-3 px-3 font-bold">Onboarding Stage</th>
                <th className="py-3 px-3 font-bold">Inventory Mode</th>
                <th className="py-3 pl-3 font-bold text-right">
                  Credential Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-default)]">
              {state.pharmacies.map((p) => (
                <tr key={p.id}>
                  <td className="py-3.5 pr-4">
                    <p className="font-bold text-[var(--color-heading)]">
                      {p.name}
                    </p>
                    <p className="text-xs text-[var(--color-muted)]">{p.area}</p>
                  </td>
                  <td className="py-3.5 px-3 text-[var(--color-body)]">
                    {p.responsiblePharmacist}
                  </td>
                  <td className="py-3.5 px-3 font-semibold tabular-nums">
                    Week {p.onboardingWeek} of 8
                  </td>
                  <td className="py-3.5 px-3">
                    {p.inventoryMode === "digital" ? (
                      <StatusBadge tone="success">
                        Verified Digital Shelf
                      </StatusBadge>
                    ) : (
                      <StatusBadge tone="info">
                        Manual Shelf Transition
                      </StatusBadge>
                    )}
                  </td>
                  <td className="py-3.5 pl-3 text-right">
                    {p.verificationStatus === "verified" ? (
                      <StatusBadge tone="teal">
                        <CheckCircle2
                          className="w-3.5 h-3.5"
                          aria-hidden="true"
                        />
                        {p.licenseCode}
                      </StatusBadge>
                    ) : (
                      <SecondaryButton
                        size="sm"
                        onClick={() => verifyPharmacyCredentials(p.id)}
                      >
                        <ShieldCheck
                          className="w-3.5 h-3.5"
                          aria-hidden="true"
                        />
                        Approve Licence Demo
                      </SecondaryButton>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Recent Ecosystem Audit Activity */}
      <section className="bg-white rounded-[16px] border border-[var(--border-default)] p-5 sm:p-6 shadow-[var(--shadow-xs)] space-y-4">
        <h2 className="text-base sm:text-lg font-bold text-[var(--color-heading)]">
          Recent Platform Audit Activity
        </h2>
        <div className="space-y-2">
          {state.auditLog.slice(0, 5).map((a) => (
            <div
              key={a.id}
              className="rounded-[10px] border border-[var(--border-default)] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
            >
              <div>
                <span className="font-bold text-[var(--color-heading)]">
                  {a.medicineName}:
                </span>{" "}
                <span className="text-[var(--color-body)]">{a.note}</span>
              </div>
              <span className="text-[var(--color-muted)] whitespace-nowrap">
                {a.actor} · {formatDateTime(a.createdAt)}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
