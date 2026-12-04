"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Lock,
  PlusCircle,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  EmptyState,
  PageHeader,
  PrimaryButton,
  SecondaryButton,
  StatusBadge,
} from "@/components/ui/primitives";
import { getSubscriptionPlan } from "@/data/subscription-plans";
import { useDemo } from "@/context/demo-context";
import { computeSimulatedAiRecommendations } from "@/lib/business-rules";

export default function PharmacyAnalyticsPage() {
  const { state, hydrated, switchSubscriptionTier, adjustStock } = useDemo();

  const pharmacy =
    state.pharmacies.find((p) => p.id === state.activePharmacyId) ??
    state.pharmacies[0];

  const activePlan = getSubscriptionPlan(pharmacy.subscriptionTier);
  const [channelFilter, setChannelFilter] = useState<
    "all" | "online_only" | "offline_only"
  >("all");

  const recommendations = useMemo(
    () =>
      computeSimulatedAiRecommendations(state, pharmacy.id, channelFilter),
    [state, pharmacy.id, channelFilter]
  );

  const chartData = useMemo(() => {
    const items = state.inventory.filter((i) => i.pharmacyId === pharmacy.id);
    const sales = state.sales.filter((s) => s.pharmacyId === pharmacy.id);

    return items.slice(0, 7).map((item) => {
      const online = sales
        .filter(
          (s) =>
            s.medicineId === item.medicineId &&
            s.channel === "shebasetu_pickup"
        )
        .reduce((acc, s) => acc + s.quantity, 0);
      const offline = sales
        .filter(
          (s) =>
            s.medicineId === item.medicineId &&
            s.channel !== "shebasetu_pickup"
        )
        .reduce((acc, s) => acc + s.quantity, 0);

      return {
        name: item.name.replace(" 500mg", "").replace(" 20mg", ""),
        onlinePickup: online,
        offlineCounter: offline,
        availableStock: item.availableStock,
      };
    });
  }, [state.inventory, state.sales, pharmacy.id]);

  return (
    <div className="space-y-6">
      <PageHeader
        badge={
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge tone="teal">
              Active Plan: {activePlan.name} (BDT {activePlan.monthlyPriceBDT}/mo)
            </StatusBadge>
            <StatusBadge tone="info">
              Simulated AI recommendation — demo data
            </StatusBadge>
          </div>
        }
        title="Sales Analytics & Simulated AI Restocking"
        subtitle="Combines ShebaSetu reservation pickups with recorded barcode/QR counter sales to surface demand velocity and expiry-aware replenishment suggestions."
        actions={
          <Link
            href="/demo/pharmacy/subscription"
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-[10px] text-xs sm:text-sm font-semibold bg-white border border-[var(--border-strong)] text-[var(--color-heading)] hover:bg-[var(--surface-tinted)]"
          >
            Manage Plan Tier
          </Link>
        }
      />

      {/* Online vs Offline Channel Movement Chart */}
      <section className="bg-white rounded-[16px] border border-[var(--border-default)] p-5 sm:p-6 shadow-[var(--shadow-xs)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[var(--color-heading)] flex items-center gap-2">
              <TrendingUp
                className="w-5 h-5 text-[var(--color-primary)]"
                aria-hidden="true"
              />
              Channel Movement vs. Available Stock (Packs)
            </h2>
            <p className="text-xs text-[var(--color-muted)]">
              Illustrative demo sales recorded across online reservations and
              physical counter entries.
            </p>
          </div>
        </div>

        {chartData.length === 0 ? (
          <EmptyState
            title="No digital inventory items to chart yet"
            description="Activate digital inventory for this pharmacy via Register Digitisation to view channel analytics."
          />
        ) : !hydrated ? (
          <div className="h-72 w-full rounded-[12px] bg-[var(--neutral-50)] border border-[var(--border-default)] flex items-center justify-center text-xs text-[var(--color-muted)]">
            Loading channel analytics chart…
          </div>
        ) : (
          <div className="h-72 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 10, right: 16, left: 0, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2EBEA" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#4F666C" }} />
                <YAxis tick={{ fontSize: 12, fill: "#4F666C" }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar
                  dataKey="onlinePickup"
                  name="ShebaSetu Pickup Sold"
                  fill="#087F78"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="offlineCounter"
                  name="Offline Counter Sold"
                  fill="#123B45"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="availableStock"
                  name="Current Available Stock"
                  fill="#9BD6CE"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* PREMIUM AI RESTOCKING INTELLIGENCE SECTION */}
      <section className="bg-white rounded-[16px] border border-[var(--border-strong)] p-5 sm:p-6 shadow-[var(--shadow-xs)] space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--border-default)] pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <Sparkles
                className="w-5 h-5 text-[var(--color-primary)]"
                aria-hidden="true"
              />
              <h2 className="text-lg font-bold text-[var(--color-heading)]">
                Premium Inventory Intelligence & Restocking Suggestions
              </h2>
              <StatusBadge tone="warning">
                Simulated AI recommendation — demo data
              </StatusBadge>
            </div>
            <p className="text-xs sm:text-sm text-[var(--color-body)]">
              Advisory mock output only — pharmacy owners make final purchasing
              decisions. Exact production forecasting formulas are deferred to
              post-pilot validation.
            </p>
          </div>

          {activePlan.entitlements.aiRestockingIntelligence ? (
            <div className="flex flex-wrap gap-1.5 shrink-0">
              {(
                [
                  { id: "all", label: "Online + Offline" },
                  { id: "online_only", label: "Online Only" },
                  { id: "offline_only", label: "Offline Only" },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setChannelFilter(f.id)}
                  className={`px-3 py-1.5 rounded-[9px] text-xs font-semibold border transition-colors ${
                    channelFilter === f.id
                      ? "bg-[var(--color-primary)] text-white border-[var(--color-primary)]"
                      : "bg-white text-[var(--color-heading)] border-[var(--border-default)] hover:bg-[var(--neutral-50)]"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {!activePlan.entitlements.aiRestockingIntelligence ? (
          /* Non-Premium Gate (Consistent handling when Basic or Growth is active) */
          <div className="rounded-[14px] bg-[var(--surface-subtle)] border border-[#BFE0DA] p-6 sm:p-8 text-center space-y-4">
            <div className="mx-auto w-12 h-12 rounded-full bg-white border border-[#BFE0DA] text-[var(--color-primary)] flex items-center justify-center">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="max-w-lg mx-auto space-y-1.5">
              <h3 className="text-lg font-bold text-[var(--color-heading)]">
                Reserved for Premium Subscribers (BDT 1,000/month cap)
              </h3>
              <p className="text-sm text-[var(--color-body)]">
                <strong>{pharmacy.name}</strong> is currently on the{" "}
                <strong>{activePlan.name}</strong> tier. Switch to the Premium
                demo tier to unlock simulated restocking quantities, online +
                offline demand velocity, and expiry-aware replenishment advice.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3 pt-1">
              <PrimaryButton
                onClick={() => switchSubscriptionTier(pharmacy.id, "premium")}
              >
                Switch Demo to Premium Tier (BDT 1,000/mo)
              </PrimaryButton>
            </div>
          </div>
        ) : recommendations.length === 0 ? (
          <EmptyState
            title="No digital inventory items available for analysis"
            description="Digitize and approve register items first to generate simulated restocking recommendations."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recommendations.map((rec) => {
              const invRow = state.inventory.find(
                (i) =>
                  i.pharmacyId === pharmacy.id &&
                  i.medicineId === rec.medicineId
              );

              return (
                <div
                  key={rec.medicineId}
                  className="rounded-[14px] border border-[var(--border-default)] p-4 sm:p-5 bg-[var(--neutral-50)]/60 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-bold text-[var(--color-heading)]">
                          {rec.medicineName}
                        </h3>
                        <p className="text-xs text-[var(--color-muted)]">
                          {rec.genericName} · SKU {rec.sku}
                        </p>
                      </div>
                      <StatusBadge
                        tone={
                          rec.riskLevel === "high"
                            ? "danger"
                            : rec.riskLevel === "medium"
                            ? "warning"
                            : "success"
                        }
                      >
                        {rec.riskLevel === "high"
                          ? "High Stock-Out Risk"
                          : rec.riskLevel === "medium"
                          ? "Moderate Watch"
                          : "Healthy Buffer"}
                      </StatusBadge>
                    </div>

                    <div className="grid grid-cols-3 gap-2 rounded-[10px] bg-white border border-[var(--border-default)] p-2.5 text-center text-xs tabular-nums">
                      <div>
                        <p className="font-extrabold text-[var(--color-heading)]">
                          {rec.availableStock}
                        </p>
                        <p className="text-[10px] text-[var(--color-muted)]">
                          Avail. Now
                        </p>
                      </div>
                      <div>
                        <p className="font-extrabold text-[var(--color-heading)]">
                          {rec.onlineUnits7d} + {rec.offlineUnits7d}
                        </p>
                        <p className="text-[10px] text-[var(--color-muted)]">
                          Online + Counter
                        </p>
                      </div>
                      <div>
                        <p className="font-extrabold text-[var(--color-primary)]">
                          +{rec.suggestedRestockQty}
                        </p>
                        <p className="text-[10px] text-[var(--color-muted)]">
                          Suggested Order
                        </p>
                      </div>
                    </div>

                    <p className="text-xs text-[var(--color-body)] leading-relaxed">
                      <strong>{rec.demandTrendLabel}:</strong> {rec.rationale}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[var(--border-default)] flex items-center justify-between gap-2">
                    <span className="text-[11px] text-[var(--color-muted)]">
                      Simulated AI recommendation — demo data
                    </span>
                    {invRow ? (
                      <SecondaryButton
                        size="sm"
                        onClick={() =>
                          adjustStock({
                            inventoryId: invRow.id,
                            deltaAvailable: rec.suggestedRestockQty,
                            actor: pharmacy.responsiblePharmacist,
                            reason: `Approved simulated AI restock suggestion (+${rec.suggestedRestockQty} packs)`,
                          })
                        }
                      >
                        <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        Simulate Restock (+{rec.suggestedRestockQty})
                      </SecondaryButton>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
