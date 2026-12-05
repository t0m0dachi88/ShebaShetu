"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Ambulance,
  Building2,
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
      label: "Roles",
      icon: <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />,
      active: pathname === "/demo",
      activeClass: "bg-[var(--surface-tinted)] text-[var(--color-primary)]",
    },
    {
      href: "/demo/customer",
      label: "Customer",
      icon: <UserRound className="w-3.5 h-3.5" aria-hidden="true" />,
      active: pathname.startsWith("/demo/customer"),
      activeClass: "bg-[var(--color-primary)] text-white",
      badge: unreadCustomerCount > 0 ? unreadCustomerCount : undefined,
    },
    {
      href: "/demo/pharmacy",
      label: "Pharmacy",
      icon: <Building2 className="w-3.5 h-3.5" aria-hidden="true" />,
      active: pathname.startsWith("/demo/pharmacy"),
      activeClass: "bg-[var(--color-primary)] text-white",
      badge: pendingPharmacyCount > 0 ? pendingPharmacyCount : undefined,
    },
    {
      href: "/demo/blood",
      label: "Blood",
      icon: <HeartHandshake className="w-3.5 h-3.5" aria-hidden="true" />,
      active: pathname.startsWith("/demo/blood"),
      activeClass: "bg-[#BE1931] text-white",
    },
    {
      href: "/demo/rescue",
      label: "Rescue",
      icon: <Ambulance className="w-3.5 h-3.5" aria-hidden="true" />,
      active: pathname.startsWith("/demo/rescue"),
      activeClass: "bg-[var(--status-warning-bg)] text-[var(--status-warning-fg)]",
    },
    {
      href: "/demo/admin",
      label: "Admin",
      icon: <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />,
      active: pathname.startsWith("/demo/admin"),
      activeClass: "bg-[var(--surface-tinted)] text-[var(--color-primary)]",
    },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-[var(--surface-card)] border-b border-[var(--border-default)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 shrink-0">
            <BrandMark href="/" compact />
            <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-[var(--surface-subtle)] border border-[var(--border-default)] text-[var(--color-muted)]">
              Demo
            </span>
          </div>

          <div className="flex items-center gap-2 min-w-0">
            <nav
              aria-label="Switch demo role"
              className="flex items-center gap-1 overflow-x-auto py-1"
            >
              {roleLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={item.active ? "page" : undefined}
                  className={cn(
                    "inline-flex items-center gap-1.5 h-8 px-2.5 rounded-[7px] text-xs font-semibold whitespace-nowrap transition-colors",
                    item.active
                      ? item.activeClass
                      : "text-[var(--color-body)] hover:text-[var(--color-heading)] hover:bg-[var(--surface-elevated)]"
                  )}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.badge !== undefined ? (
                    <span
                      className={cn(
                        "px-1.5 py-0.5 text-[10px] font-bold rounded-full tabular-nums leading-none",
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

            <button
              type="button"
              onClick={() => setResetOpen(true)}
              className="inline-flex items-center gap-1 h-8 px-2.5 rounded-[7px] text-xs font-semibold bg-[var(--surface-subtle)] border border-[var(--border-strong)] text-[var(--color-heading)] hover:bg-[var(--surface-elevated)] shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Reset</span>
            </button>
            <LanguageToggle className="shrink-0" />
            <ThemeToggle className="shrink-0" />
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
