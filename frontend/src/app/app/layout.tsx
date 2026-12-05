"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  FileScan,
  FlaskConical,
  HeartHandshake,
  PackageCheck,
  Pill,
} from "lucide-react";
import { RoleGuard } from "@/components/auth/role-guard";
import { ConcentricServiceHub } from "@/components/hub/concentric-service-hub";
import { AccountMenu } from "@/components/layout/account-menu";
import { BrandMark } from "@/components/layout/brand-mark";
import { QuickRoleSwitcher } from "@/components/layout/quick-role-switcher";
import { LanguageToggle } from "@/components/ui/language-toggle";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useAuth } from "@/context/auth-context";
import { useDemo } from "@/context/demo-context";
import { useLanguage } from "@/context/language-context";
import { cn } from "@/lib/utils";

const MOBILE_BOTTOM_TABS = [
  { href: "/app", labelEn: "Hub", labelBn: "হুইল", icon: Compass, exact: true },
  {
    href: "/app/medicines",
    labelEn: "Pharma",
    labelBn: "ওষুধ",
    icon: Pill,
    exact: false,
  },
  {
    href: "/app/rx-scan",
    labelEn: "Upload Rx",
    labelBn: "প্রেসক্রিপশন",
    icon: FileScan,
    exact: false,
  },
  {
    href: "/app/reservations",
    labelEn: "Pickups",
    labelBn: "সংগ্রহ",
    icon: PackageCheck,
    exact: false,
  },
  {
    href: "/app/blood",
    labelEn: "Blood",
    labelBn: "রক্ত",
    icon: HeartHandshake,
    exact: false,
  },
];

export default function PatientAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user } = useAuth();
  const { state } = useDemo();
  const { t } = useLanguage();

  const activeReservationCount = state.reservations.filter(
    (r) =>
      user &&
      r.customerName.startsWith(user.name) &&
      (r.status === "pending" || r.status === "confirmed")
  ).length;

  const isAppHome = pathname === "/app";

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <RoleGuard allowedRole="patient">
      <div className="min-h-screen flex flex-col bg-[var(--surface-canvas)] pb-[calc(4.75rem+env(safe-area-inset-bottom))] lg:pb-0">
        {/* Minimal Utility Header — All Module Navigation Handled by the Wheel */}
        <header className="sticky top-0 z-40 bg-[var(--surface-card)]/95 backdrop-blur-md border-b border-[var(--border-default)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <BrandMark href="/app" compact />
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-semibold whitespace-nowrap shrink-0 bg-[var(--surface-elevated)] border border-[var(--border-default)] text-[var(--color-muted)]">
                <FlaskConical
                  className="w-3 h-3 text-[var(--color-primary)] shrink-0"
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">
                  {t("Demo mode", "ডেমো মোড")}
                </span>
                <span className="sm:hidden">{t("Demo", "ডেমো")}</span>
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

        {/* Main Workspace — /app opens on the expanded service wheel; quick actions remain secondary shortcuts. Subpages use the compact collapsible wheel. */}
        <main
          id="main-content"
          className={cn(
            "flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 lg:py-7 fade-in",
            isAppHome
              ? "flex flex-col justify-center"
              : "space-y-6"
          )}
        >
          {!isAppHome ? (
            <ConcentricServiceHub
              variant="app-nav"
              defaultCollapsed={true}
            />
          ) : null}

          {children}

          {!isAppHome ? (
            <p className="mt-10 pt-4 border-t border-[var(--border-default)] text-[11px] text-[var(--color-muted)] text-center">
              {t(
                "ShebaSetu interactive prototype — all pharmacies, stock counts, prices, reservations, donor statuses, and simulated AI outputs are illustrative demo data.",
                "সেবাসেতু ইন্টারেক্টিভ প্রোটোটাইপ — সকল ফার্মেসি, স্টক, মূল্য, রিজার্ভেশন এবং রক্তদাতার তথ্য শুধুমাত্র ডেমো প্রদর্শনের জন্য।"
              )}
            </p>
          ) : null}
        </main>

        {/* Mobile Bottom Quick Bar (<= 5 items per UX guidelines) */}
        <nav
          aria-label="Mobile patient navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[var(--surface-card)]/95 backdrop-blur-md border-t border-[var(--border-default)] px-2 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))]"
        >
          <ul className="grid grid-cols-5 gap-1">
            {MOBILE_BOTTOM_TABS.map((item) => {
              const Icon = item.icon;
              const active = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);
              const showBadge =
                item.href === "/app/reservations" && activeReservationCount > 0;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative min-h-11 flex flex-col items-center justify-center gap-0.5 py-1 rounded-[10px] text-[10px] font-semibold",
                      active
                        ? item.href === "/app/blood"
                          ? "text-[#C81E3A] dark:text-[#FB7185]"
                          : "text-[var(--color-primary)]"
                        : "text-[var(--color-muted)]"
                    )}
                  >
                    <Icon className="w-4 h-4" aria-hidden="true" />
                    <span>{t(item.labelEn, item.labelBn)}</span>
                    {showBadge ? (
                      <span className="absolute top-1 right-2.5 w-4 h-4 rounded-full bg-[var(--color-primary)] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                        {activeReservationCount}
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </RoleGuard>
  );
}
