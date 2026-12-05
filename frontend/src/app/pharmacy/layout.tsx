"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  ClipboardList,
  CreditCard,
  FlaskConical,
  LayoutDashboard,
  Package,
  QrCode,
  Store,
} from "lucide-react";
import { RoleGuard } from "@/components/auth/role-guard";
import { AccountMenu } from "@/components/layout/account-menu";
import { BrandMark } from "@/components/layout/brand-mark";
import { QuickRoleSwitcher } from "@/components/layout/quick-role-switcher";
import { StatusBadge } from "@/components/ui/primitives";
import { LanguageToggle } from "@/components/ui/language-toggle";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useDemo } from "@/context/demo-context";
import { cn } from "@/lib/utils";

const PHARMACY_NAV = [
  { href: "/pharmacy", label: "Overview", icon: LayoutDashboard, exact: true },
  {
    href: "/pharmacy/inventory",
    label: "Inventory & Register AI",
    icon: Package,
    exact: false,
  },
  {
    href: "/pharmacy/reservations",
    label: "Reservations & Checks",
    icon: ClipboardList,
    exact: false,
  },
  {
    href: "/pharmacy/sales",
    label: "Counter Sales & History",
    icon: QrCode,
    exact: false,
  },
  {
    href: "/pharmacy/analytics",
    label: "Analytics & AI Restock",
    icon: BarChart3,
    exact: false,
  },
  {
    href: "/pharmacy/subscription",
    label: "Subscription Plan",
    icon: CreditCard,
    exact: false,
  },
];

export default function DedicatedPharmacyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { state } = useDemo();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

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
    <RoleGuard allowedRole="pharmacy">
      <div className="min-h-screen flex flex-col bg-[var(--surface-canvas)]">
        {/* Clean Pharmacy SaaS Top Bar */}
        <header className="sticky top-0 z-40 h-15 bg-[var(--surface-card)]/95 backdrop-blur-md border-b border-[var(--border-default)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <BrandMark href="/pharmacy" compact />
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--surface-tinted)] text-[var(--color-primary)]">
                <Store className="w-3 h-3" aria-hidden="true" />
                Pharmacy Portal
              </span>
              <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--surface-elevated)] border border-[var(--border-default)] text-[var(--color-muted)]">
                <FlaskConical className="w-3 h-3" aria-hidden="true" />
                Demo mode
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden sm:block">
                <QuickRoleSwitcher />
              </div>
              <LanguageToggle />
              <ThemeToggle />
              <AccountMenu />
            </div>
          </div>
        </header>

        {/* Pharmacy Workspace */}
        <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            <aside className="lg:col-span-3 space-y-4 lg:sticky lg:top-22">
              <div className="bg-[var(--surface-card)] rounded-[14px] border border-[var(--border-default)] p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--color-muted)]">
                    Signed-in pharmacy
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
                <p className="text-sm font-bold text-[var(--color-heading)]">
                  {activePharmacy.name}
                </p>
                <p className="text-xs text-[var(--color-muted)]">
                  {activePharmacy.area.replace(/\s*\(Illustrative\)/, "")}
                </p>
                <p className="text-[11px] font-medium text-[var(--color-primary)]">
                  {activePharmacy.inventoryMode === "digital"
                    ? "Verified digital inventory"
                    : "Manual shelf confirmation mode"}
                </p>
              </div>

              <nav
                aria-label="Pharmacy navigation"
                className="bg-[var(--surface-card)] rounded-[14px] border border-[var(--border-default)] p-2 flex lg:flex-col gap-1 overflow-x-auto"
              >
                {PHARMACY_NAV.map((item) => {
                  const Icon = item.icon;
                  const active = item.exact
                    ? pathname === item.href
                    : pathname.startsWith(item.href);
                  const showQueueBadge =
                    item.href === "/pharmacy/reservations" &&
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
                          : "text-[var(--color-heading)] hover:bg-[var(--surface-elevated)]"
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

            <main id="main-content" className="lg:col-span-9 min-w-0">
              {children}
            </main>
          </div>
        </div>
      </div>
    </RoleGuard>
  );
}
