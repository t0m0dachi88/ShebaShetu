"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Ambulance,
  Compass,
  FileScan,
  FlaskConical,
  HeartHandshake,
  MessageSquareLock,
  PackageCheck,
  Search,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { RoleGuard } from "@/components/auth/role-guard";
import { AccountMenu } from "@/components/layout/account-menu";
import { BrandMark } from "@/components/layout/brand-mark";
import { QuickRoleSwitcher } from "@/components/layout/quick-role-switcher";
import { LanguageToggle } from "@/components/ui/language-toggle";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useAuth } from "@/context/auth-context";
import { useDemo } from "@/context/demo-context";
import { useLanguage } from "@/context/language-context";
import { cn } from "@/lib/utils";

type PatientPill = {
  id: string;
  href: string;
  labelEn: string;
  labelBn: string;
  icon: React.ComponentType<{ className?: string }>;
  domain: "neutral" | "pharma" | "blood" | "rescue";
};

const TOP_PILLS: PatientPill[] = [
  {
    id: "hub",
    href: "/",
    labelEn: "Home Hub",
    labelBn: "হোম হাব",
    icon: Compass,
    domain: "neutral",
  },
  {
    id: "pharma-search",
    href: "/app",
    labelEn: "Pharma Search",
    labelBn: "ওষুধ খুঁজুন",
    icon: Search,
    domain: "pharma",
  },
  {
    id: "pharma-ai",
    href: "/app/rx-scan",
    labelEn: "AI Rx Scan",
    labelBn: "প্রেসক্রিপশন স্ক্যান",
    icon: FileScan,
    domain: "pharma",
  },
  {
    id: "pickups",
    href: "/app/reservations",
    labelEn: "Pickups",
    labelBn: "রিজার্ভেশন",
    icon: PackageCheck,
    domain: "pharma",
  },
  {
    id: "blood-discovery",
    href: "/app/blood?tab=discovery",
    labelEn: "Blood Discovery",
    labelBn: "রক্ত অনুসন্ধান",
    icon: HeartHandshake,
    domain: "blood",
  },
  {
    id: "blood-safety",
    href: "/app/blood?tab=safety",
    labelEn: "4-Mo Safety",
    labelBn: "৪-মাস সুরক্ষা",
    icon: ShieldCheck,
    domain: "blood",
  },
  {
    id: "blood-connect",
    href: "/app/blood?tab=connect",
    labelEn: "Private Connect",
    labelBn: "প্রাইভেট চ্যাট",
    icon: MessageSquareLock,
    domain: "blood",
  },
  {
    id: "rescue",
    href: "/app/rescue",
    labelEn: "Rescue",
    labelBn: "রেসকিউ",
    icon: Ambulance,
    domain: "rescue",
  },
  {
    id: "profile",
    href: "/app/profile",
    labelEn: "Profile",
    labelBn: "প্রোফাইল",
    icon: UserRound,
    domain: "neutral",
  },
];

const MOBILE_BOTTOM_TABS = [
  { href: "/app", labelEn: "Pharma", labelBn: "ওষুধ", icon: Search, exact: true },
  {
    href: "/app/rx-scan",
    labelEn: "Rx Scan",
    labelBn: "স্ক্যান",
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
  {
    href: "/app/profile",
    labelEn: "Profile",
    labelBn: "প্রোফাইল",
    icon: UserRound,
    exact: false,
  },
];

function UnifiedModulePillBar({
  activeReservationCount,
}: {
  activeReservationCount: number;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { t } = useLanguage();

  const currentTab = searchParams?.get("tab");

  const isPillActive = (pill: PatientPill) => {
    if (pill.id === "hub") return pathname === "/";
    if (pill.id === "pharma-search") return pathname === "/app";
    if (pill.id === "pharma-ai") return pathname.startsWith("/app/rx-scan");
    if (pill.id === "pickups") return pathname.startsWith("/app/reservations");
    if (pill.id === "blood-discovery") {
      return (
        pathname.startsWith("/app/blood") &&
        (!currentTab || currentTab === "discovery")
      );
    }
    if (pill.id === "blood-safety") {
      return pathname.startsWith("/app/blood") && currentTab === "safety";
    }
    if (pill.id === "blood-connect") {
      return pathname.startsWith("/app/blood") && currentTab === "connect";
    }
    if (pill.id === "rescue") return pathname.startsWith("/app/rescue");
    if (pill.id === "profile") return pathname.startsWith("/app/profile");
    return false;
  };

  return (
    <nav
      aria-label="Unified ShebaSetu module navigation"
      className="flex items-center gap-1.5 overflow-x-auto py-2 no-scrollbar"
    >
      {TOP_PILLS.map((pill) => {
        const Icon = pill.icon;
        const active = isPillActive(pill);
        const isBlood = pill.domain === "blood";
        const showBadge =
          pill.id === "pickups" && activeReservationCount > 0;

        return (
          <Link
            key={pill.id}
            href={pill.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-xs font-semibold whitespace-nowrap border transition-colors",
              active
                ? isBlood
                  ? "bg-[#C81E3A]/15 text-[#C81E3A] dark:text-[#FB7185] border-[#C81E3A]/40"
                  : "bg-[var(--surface-tinted)] text-[var(--color-primary)] border-[var(--color-primary)]/40"
                : "border-transparent text-[var(--color-heading)] hover:bg-[var(--surface-elevated)]"
            )}
          >
            <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{t(pill.labelEn, pill.labelBn)}</span>
            {showBadge ? (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[var(--color-primary)] text-white tabular-nums leading-none">
                {activeReservationCount}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}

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

  return (
    <RoleGuard allowedRole="patient">
      <div className="min-h-screen flex flex-col bg-[var(--surface-canvas)] pb-16 lg:pb-0">
        {/* Unified Top Navigation Bar (Brand + Module Pills + Role + EN/বাং + Theme + Account) */}
        <header className="sticky top-0 z-40 bg-[var(--surface-card)]/95 backdrop-blur-md border-b border-[var(--border-default)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="h-15 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <BrandMark href="/" compact />
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[var(--surface-tinted)] text-[var(--color-primary)] border border-[var(--color-primary)]/25">
                  {t("Unified Hub", "একীভূত সেবা")}
                </span>
                <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--surface-elevated)] border border-[var(--border-default)] text-[var(--color-muted)]">
                  <FlaskConical
                    className="w-3 h-3 text-[var(--color-primary)]"
                    aria-hidden="true"
                  />
                  {t("Demo mode", "ডেমো মোড")}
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

            {/* Module Pill Strip */}
            <div className="border-t border-[var(--border-default)]/70">
              <Suspense
                fallback={
                  <div className="h-11" aria-hidden="true" />
                }
              >
                <UnifiedModulePillBar
                  activeReservationCount={activeReservationCount}
                />
              </Suspense>
            </div>
          </div>
        </header>

        {/* Full-Width Spacious Workspace */}
        <main
          id="main-content"
          className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 fade-in"
        >
          {children}
          <p className="mt-10 pt-4 border-t border-[var(--border-default)] text-[11px] text-[var(--color-muted)] text-center">
            {t(
              "ShebaSetu interactive prototype — all pharmacies, stock counts, prices, reservations, donor statuses, and simulated AI outputs are illustrative demo data.",
              "সেবাসেতু ইন্টারেক্টিভ প্রোটোটাইপ — সকল ফার্মেসি, স্টক, মূল্য, রিজার্ভেশন এবং রক্তদাতার তথ্য শুধুমাত্র ডেমো প্রদর্শনের জন্য।"
            )}
          </p>
        </main>

        {/* Mobile Bottom App Tab Bar (<= 5 items per UX guidelines) */}
        <nav
          aria-label="Mobile patient navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[var(--surface-card)]/95 backdrop-blur-md border-t border-[var(--border-default)] px-2 py-1.5"
        >
          <ul className="grid grid-cols-5 gap-1">
            {MOBILE_BOTTOM_TABS.map((item) => {
              const Icon = item.icon;
              const active = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "min-h-11 flex flex-col items-center justify-center gap-0.5 py-1 rounded-[10px] text-[10px] font-semibold",
                      active
                        ? item.href === "/app/blood"
                          ? "text-[#C81E3A] dark:text-[#FB7185]"
                          : "text-[var(--color-primary)]"
                        : "text-[var(--color-muted)]"
                    )}
                  >
                    <Icon className="w-4 h-4" aria-hidden="true" />
                    <span>{t(item.labelEn, item.labelBn)}</span>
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
