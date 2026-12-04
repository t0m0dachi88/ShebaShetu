"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  Package,
  QrCode,
  Store,
} from "lucide-react";
import { StatusBadge } from "@/components/ui/primitives";
import { useDemo } from "@/context/demo-context";
import { cn } from "@/lib/utils";

const PHARMACY_NAV = [
  {
    href: "/demo/pharmacy",
    label: "Overview",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    href: "/demo/pharmacy/inventory",
    label: "Inventory & Register AI",
    icon: Package,
    exact: false,
  },
  {
    href: "/demo/pharmacy/reservations",
    label: "Reservations & Checks",
    icon: ClipboardList,
    exact: false,
  },
  {
    href: "/demo/pharmacy/sales",
    label: "Counter Sales & History",
    icon: QrCode,
    exact: false,
  },
  {
    href: "/demo/pharmacy/analytics",
    label: "Analytics & AI Restock",
    icon: BarChart3,
    exact: false,
  },
  {
    href: "/demo/pharmacy/subscription",
    label: "Subscription Plan",
    icon: CreditCard,
    exact: false,
  },
];

export default function PharmacyPortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { state, setActivePharmacy } = useDemo();

  const activePharmacy =
    state.pharmacies.find((p) => p.id === state.activePharmacyId) ??
    state.pharmacies[0];

  const pendingActionCount =
    state.reservations.filter(
      (r) => r.pharmacyId === activePharmacy.id && r.status === "pending"
    ).length +
    state.manualRequests.filter(
      (m) => m.pharmacyId === activePharmacy.id && m.status === "pending"
    ).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Sidebar Navigation (Desktop) + Compact Workspace Switcher (Mobile & Desktop) */}
        <aside className="lg:col-span-3 space-y-4 lg:sticky lg:top-28">
        <div className="bg-white rounded-[14px] border border-[var(--border-default)] shadow-[var(--shadow-xs)] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-muted)]">
              <Store className="w-3.5 h-3.5 text-[var(--color-primary)]" aria-hidden="true" />
              Active pharmacy
            </span>
            <StatusBadge
              tone={
                activePharmacy.subscriptionTier === "premium"
                  ? "teal"
                  : activePharmacy.subscriptionTier === "growth"
                  ? "info"
                  : "neutral"
              }
            >
              {activePharmacy.subscriptionTier.toUpperCase()}
            </StatusBadge>
          </div>

          <div>
            <label htmlFor="portal-pharmacy-switcher" className="sr-only">
              Switch active demo pharmacy
            </label>
            <select
              id="portal-pharmacy-switcher"
              value={activePharmacy.id}
              onChange={(e) => setActivePharmacy(e.target.value)}
              className="w-full h-10 px-3 rounded-[10px] border border-[var(--border-strong)] text-sm font-bold text-[var(--color-heading)] bg-[var(--neutral-50)]"
            >
              {state.pharmacies.map((pharma) => (
                <option key={pharma.id} value={pharma.id}>
                  {pharma.name}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs text-[var(--color-muted)]">
              {activePharmacy.area.replace(/\s*\(Illustrative\)/, "")}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-[var(--color-body)]">
              {activePharmacy.inventoryMode === "digital"
                ? "Verified digital inventory"
                : "Manual shelf confirmation mode"}
            </p>
          </div>
        </div>

          <nav
            aria-label="Pharmacy portal navigation"
            className="bg-white rounded-[14px] border border-[var(--border-default)] p-2 shadow-[var(--shadow-xs)] flex lg:flex-col gap-1 overflow-x-auto"
          >
            {PHARMACY_NAV.map((item) => {
              const Icon = item.icon;
              const active = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);
              const showQueueBadge =
                item.href === "/demo/pharmacy/reservations" &&
                pendingActionCount > 0;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center justify-between gap-2 px-3 py-2.5 rounded-[10px] text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors",
                    active
                      ? "bg-[var(--surface-tinted)] text-[var(--color-primary)]"
                      : "text-[var(--color-heading)] hover:bg-[var(--neutral-100)]"
                  )}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  {showQueueBadge ? (
                    <span className="px-1.5 py-0.5 text-[11px] font-bold rounded-full bg-[var(--status-warning-bg)] text-[var(--status-warning-fg)] border border-[var(--status-warning-border)] tabular-nums">
                      {pendingActionCount}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Main Operational Content */}
        <div className="lg:col-span-9 min-w-0">{children}</div>
      </div>
    </div>
  );
}
