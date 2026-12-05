"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  FileScan,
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
import { Modal } from "@/components/ui/modal";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useAuth } from "@/context/auth-context";
import { useDemo } from "@/context/demo-context";
import { useLanguage } from "@/context/language-context";
import { cn } from "@/lib/utils";

const PATIENT_NAV_ITEMS = [
  { href: "/app", labelEn: "Hub", labelBn: "হাব", icon: Compass, exact: true },
  {
    href: "/app/medicines",
    labelEn: "Medicines",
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
] as const;

export default function PatientAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user } = useAuth();
  const { state } = useDemo();
  const { t } = useLanguage();
  const [wheelModalOpen, setWheelModalOpen] = useState(false);

  const activeReservationCount = state.reservations.filter(
    (r) =>
      user &&
      r.customerName.startsWith(user.name) &&
      (r.status === "pending" || r.status === "confirmed")
  ).length;

  const isAppHome = pathname === "/app";

  useEffect(() => {
    setWheelModalOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <RoleGuard allowedRole="patient">
      <div className="min-h-screen flex flex-col bg-[var(--surface-canvas)] pb-[calc(4.5rem+env(safe-area-inset-bottom))] lg:pb-0">
        {/* Clean Product Top Bar — Inline Workspace Links + 1-Click Wheel Launcher */}
        <header className="sticky top-0 z-40 bg-[var(--surface-card)] border-b border-[var(--border-default)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3">
            <div className="flex items-center gap-4 min-w-0">
              <div className="flex items-center gap-2 shrink-0">
                <BrandMark href="/app" compact />
                <span className="px-2 py-0.5 rounded text-[11px] font-semibold whitespace-nowrap bg-[var(--surface-subtle)] border border-[var(--border-default)] text-[var(--color-muted)]">
                  {t("Demo", "ডেমো")}
                </span>
              </div>

              <nav
                aria-label={t("Patient workspace navigation", "রোগী নেভিগেশন")}
                className="hidden lg:flex items-center gap-1 border-l border-[var(--border-default)] pl-4"
              >
                {PATIENT_NAV_ITEMS.map((item) => {
                  const active = item.exact
                    ? pathname === item.href
                    : pathname.startsWith(item.href);
                  const showBadge =
                    item.href === "/app/reservations" &&
                    activeReservationCount > 0;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "inline-flex items-center gap-1.5 h-8 px-3 rounded-[7px] text-xs font-semibold whitespace-nowrap transition-colors",
                        active
                          ? item.href === "/app/blood"
                            ? "bg-[#BE1931]/12 text-[#BE1931] dark:text-[#FDA4AF]"
                            : "bg-[var(--surface-tinted)] text-[var(--color-primary)]"
                          : "text-[var(--color-body)] hover:text-[var(--color-heading)] hover:bg-[var(--surface-elevated)]"
                      )}
                    >
                      <span>{t(item.labelEn, item.labelBn)}</span>
                      {showBadge ? (
                        <span className="px-1.5 py-0.5 rounded-full bg-[var(--color-primary)] text-white text-[10px] font-bold leading-none tabular-nums">
                          {activeReservationCount}
                        </span>
                      ) : null}
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {!isAppHome ? (
                <button
                  type="button"
                  onClick={() => setWheelModalOpen(true)}
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-[8px] text-xs font-semibold whitespace-nowrap bg-[var(--surface-subtle)] border border-[var(--border-strong)] text-[var(--color-heading)] hover:bg-[var(--surface-elevated)] transition-colors"
                >
                  <Compass
                    className="w-3.5 h-3.5 text-[var(--color-primary)] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{t("Wheel", "হুইল")}</span>
                </button>
              ) : null}
              <div className="hidden md:block">
                <QuickRoleSwitcher />
              </div>
              <LanguageToggle />
              <ThemeToggle />
              <AccountMenu />
            </div>
          </div>
        </header>

        {/* Primary Task Workspace — Zero Banner Overhead on Subpages */}
        <main
          id="main-content"
          className={cn(
            "flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8",
            isAppHome && "flex flex-col justify-center"
          )}
        >
          {children}
        </main>

        {!isAppHome ? (
          <footer className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 border-t border-[var(--border-default)] text-[11px] text-[var(--color-muted)] flex flex-wrap items-center justify-between gap-2">
            <span>
              {t(
                "ShebaSetu interactive prototype — illustrative demo data; no real orders or payments are processed.",
                "সেবাসেতু ইন্টারেক্টিভ প্রোটোটাইপ — সকল তথ্য শুধুমাত্র ডেমো প্রদর্শনের জন্য।"
              )}
            </span>
            <Link
              href="/app/future-plans"
              className="font-semibold text-[var(--color-body)] hover:text-[var(--color-heading)]"
            >
              {t("Planned Roadmap", "ভবিষ্যৎ পরিকল্পনা")}
            </Link>
          </footer>
        ) : null}

        {/* Mobile Bottom Bar (<= 5 items) */}
        <nav
          aria-label="Mobile patient navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[var(--surface-card)] border-t border-[var(--border-default)] px-2 pt-1 pb-[calc(0.35rem+env(safe-area-inset-bottom))]"
        >
          <ul className="grid grid-cols-5 gap-1">
            {PATIENT_NAV_ITEMS.map((item) => {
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
                      "relative min-h-11 flex flex-col items-center justify-center gap-0.5 py-1 rounded-[8px] text-[10px] font-semibold",
                      active
                        ? item.href === "/app/blood"
                          ? "text-[#BE1931] dark:text-[#FDA4AF]"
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

        {/* On-Demand Navigation Wheel Modal for Subpages */}
        <Modal
          open={wheelModalOpen}
          onClose={() => setWheelModalOpen(false)}
          maxWidth="4xl"
          title={t("ShebaSetu Service Wheel", "সেবাসেতু সার্ভিস হুইল")}
          description={t(
            "Select any Pharmacy or Blood Network segment to switch modules.",
            "যেকোনো ফার্মেসি বা ব্লাড নেটওয়ার্ক অংশে ক্লিক করে সরাসরি সেই মডিউলে যান।"
          )}
        >
          <ConcentricServiceHub
            variant="modal"
            onNavigate={() => setWheelModalOpen(false)}
          />
        </Modal>
      </div>
    </RoleGuard>
  );
}
