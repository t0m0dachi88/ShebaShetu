"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Ambulance,
  ArrowLeft,
  Building2,
  FlaskConical,
  HeartHandshake,
  LayoutGrid,
  RotateCcw,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { BrandMark } from "@/components/layout/brand-mark";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { LanguageToggle } from "@/components/ui/language-toggle";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useDemo } from "@/context/demo-context";
import { cn } from "@/lib/utils";

export function DemoBanner() {
  const pathname = usePathname();
  const { state, resetDemo } = useDemo();
  const [resetOpen, setResetOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const activePharmacy =
    state.pharmacies.find((p) => p.id === state.activePharmacyId) ??
    state.pharmacies[0];

  const pendingPharmacyCount =
    state.reservations.filter(
      (r) => r.pharmacyId === activePharmacy.id && r.status === "pending"
    ).length +
    state.manualRequests.filter((m) => m.status === "pending").length;

  const unreadCustomerCount = state.notifications.filter(
    (n) => n.audience === "customer" && !n.read
  ).length;

  const roleLinks = [
    {
      href: "/demo",
      label: "All Roles",
      icon: <LayoutGrid className="w-4 h-4" aria-hidden="true" />,
      active: pathname === "/demo",
      activeClass: "bg-[var(--surface-tinted)] text-[var(--color-primary)] border border-[var(--border-strong)]",
    },
    {
      href: "/demo/customer",
      label: "Customer",
      icon: <UserRound className="w-4 h-4" aria-hidden="true" />,
      active: pathname.startsWith("/demo/customer"),
      activeClass: "bg-[var(--color-primary)] text-white shadow-xs",
      badge: unreadCustomerCount > 0 ? unreadCustomerCount : undefined,
    },
    {
      href: "/demo/pharmacy",
      label: "Pharmacy",
      icon: <Building2 className="w-4 h-4" aria-hidden="true" />,
      active: pathname.startsWith("/demo/pharmacy"),
      activeClass: "bg-[var(--color-primary)] text-white shadow-xs",
      badge: pendingPharmacyCount > 0 ? pendingPharmacyCount : undefined,
    },
    {
      href: "/demo/blood",
      label: "Blood",
      icon: <HeartHandshake className="w-4 h-4" aria-hidden="true" />,
      active: pathname.startsWith("/demo/blood"),
      activeClass: "bg-[#E11D48] text-white shadow-xs",
    },
    {
      href: "/demo/rescue",
      label: "Rescue",
      icon: <Ambulance className="w-4 h-4" aria-hidden="true" />,
      active: pathname.startsWith("/demo/rescue"),
      activeClass: "bg-[#D97706] text-white shadow-xs",
    },
    {
      href: "/demo/admin",
      label: "Admin",
      icon: <ShieldCheck className="w-4 h-4" aria-hidden="true" />,
      active: pathname.startsWith("/demo/admin"),
      activeClass: "bg-[var(--surface-tinted)] text-[var(--color-primary)] border border-[var(--border-strong)]",
    },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 shadow-[var(--shadow-xs)]">
        {/* Soft charcoal demo status bar */}
        <div className="bg-[var(--surface-elevated)] text-[var(--color-body)] border-b border-[var(--border-default)] px-4 sm:px-6 lg:px-8 py-1.5">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--surface-tinted)] text-[var(--color-primary)] font-bold tracking-wide">
                <FlaskConical className="w-3 h-3" aria-hidden="true" />
                Demo Mode
              </span>
              <span className="text-[var(--color-body)]">
                Interactive prototype — all records and actions are simulated in
                your browser.
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="inline-flex items-center gap-1 text-[var(--color-body)] hover:text-[var(--color-heading)] font-semibold"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                Website
              </Link>
              <button
                type="button"
                onClick={() => setResetOpen(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[var(--surface-card)] hover:bg-[var(--surface-tinted)] text-[var(--color-heading)] border border-[var(--border-default)] font-semibold transition-colors"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                Reset
              </button>
            </div>
          </div>
        </div>

        {/* Theme-aware role switcher bar */}
        <div className="bg-[var(--surface-card)]/95 backdrop-blur-md border-b border-[var(--border-default)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
            <BrandMark href="/demo" compact />

            <div className="flex items-center gap-2 min-w-0">
              <nav
                aria-label="Switch demo role"
                className="flex items-center gap-1.5 overflow-x-auto py-1"
              >
                {roleLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={item.active ? "page" : undefined}
                    className={cn(
                      "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors",
                      item.active
                        ? item.activeClass
                        : "text-[var(--color-heading)] hover:bg-[var(--surface-tinted)]"
                    )}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                    {item.badge !== undefined ? (
                      <span
                        className={cn(
                          "ml-0.5 px-1.5 py-0.5 text-[10px] font-bold rounded-full tabular-nums",
                          item.active
                            ? "bg-white/25 text-white"
                            : "bg-[var(--status-warning-bg)] text-[var(--status-warning-fg)]"
                        )}
                      >
                        {item.badge}
                      </span>
                    ) : null}
                  </Link>
                ))}
              </nav>
              <LanguageToggle className="shrink-0" />
              <ThemeToggle className="shrink-0" />
            </div>
          </div>
        </div>
      </header>

      <ConfirmDialog
        open={resetOpen}
        title="Reset demo data?"
        description="All sample pharmacies, medicine stock counts, reservations, counter sales, subscription plans, and Blood coordination state will return to their starting values."
        confirmLabel="Reset demo"
        cancelLabel="Cancel"
        tone="danger"
        onConfirm={resetDemo}
        onClose={() => setResetOpen(false)}
      />
    </>
  );
}
