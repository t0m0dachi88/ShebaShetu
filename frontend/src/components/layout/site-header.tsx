"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { BrandMark } from "@/components/layout/brand-mark";
import { AccountMenu } from "@/components/layout/account-menu";
import { QuickRoleSwitcher } from "@/components/layout/quick-role-switcher";
import { LinkButton } from "@/components/ui/primitives";
import { LanguageToggle } from "@/components/ui/language-toggle";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useAuth } from "@/context/auth-context";
import { useLanguage } from "@/context/language-context";
import { getHomeRouteForRole } from "@/data/demo-accounts";
import { cn } from "@/lib/utils";

const PUBLIC_NAV = [
  { href: "/", labelEn: "Home Hub", labelBn: "হোম হাব" },
  { href: "/about", labelEn: "About", labelBn: "পরিচিতি" },
  { href: "/solutions", labelEn: "Solutions", labelBn: "সমাধান" },
  { href: "/how-it-works", labelEn: "How It Works", labelBn: "কীভাবে কাজ করে" },
  { href: "/contact", labelEn: "Contact", labelBn: "যোগাযোগ" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-40 bg-[var(--surface-card)] border-b border-[var(--border-default)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[var(--color-primary)] focus:text-white focus:font-semibold"
      >
        Skip to main content
      </a>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <BrandMark />

        <nav
          aria-label="Primary navigation"
          className="hidden xl:flex items-center gap-1"
        >
          {PUBLIC_NAV.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "px-3 py-1.5 rounded-[10px] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap",
                  active
                    ? "bg-[var(--surface-tinted)] text-[var(--color-primary)] border border-[var(--color-primary)]/30"
                    : "text-[var(--color-heading)] hover:bg-[var(--neutral-100)]"
                )}
              >
                {t(item.labelEn, item.labelBn)}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          <QuickRoleSwitcher />
          <LanguageToggle />
          <ThemeToggle />
          {user ? (
            <>
              <LinkButton
                href={getHomeRouteForRole(user.role)}
                variant="primary"
                size="sm"
              >
                {t("Open Workspace", "ওয়ার্কস্পেস")}
              </LinkButton>
              <AccountMenu />
            </>
          ) : (
            <>
              <LinkButton href="/login" variant="secondary" size="sm">
                {t("Sign In", "লগইন")}
              </LinkButton>
              <LinkButton href="/signup" variant="primary" size="sm">
                {t("Explore Demo", "ডেমো দেখুন")}
              </LinkButton>
            </>
          )}
        </div>

        <div className="md:hidden flex items-center gap-1.5">
          <LanguageToggle />
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-site-menu"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="p-2 rounded-[10px] border border-[var(--border-default)] text-[var(--color-heading)] hover:bg-[var(--surface-tinted)]"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div
          id="mobile-site-menu"
          className="md:hidden border-t border-[var(--border-default)] bg-[var(--surface-card)] px-4 pt-3 pb-5 space-y-3 shadow-[var(--shadow-sm)]"
        >
          <div className="pb-2 border-b border-[var(--border-default)] flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--color-muted)]">
              {t("Quick Demo Role:", "দ্রুত ডেমো ভূমিকা:")}
            </span>
            <QuickRoleSwitcher />
          </div>
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {PUBLIC_NAV.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "px-3.5 py-2.5 rounded-[10px] text-sm font-semibold",
                    active
                      ? "bg-[var(--surface-tinted)] text-[var(--color-primary)]"
                      : "text-[var(--color-heading)] hover:bg-[var(--neutral-100)]"
                  )}
                >
                  {t(item.labelEn, item.labelBn)}
                </Link>
              );
            })}
          </nav>
          <div className="pt-2 flex flex-col gap-2">
            {user ? (
              <LinkButton
                href={getHomeRouteForRole(user.role)}
                variant="primary"
                size="md"
                className="w-full"
              >
                {t("Open Workspace", "ওয়ার্কস্পেস খুলুন")} ({user.name})
              </LinkButton>
            ) : (
              <>
                <LinkButton href="/login" variant="secondary" size="md" className="w-full">
                  {t("Sign In (Demo Accounts)", "সাইন ইন (ডেমো অ্যাকাউন্ট)")}
                </LinkButton>
                <LinkButton href="/signup" variant="primary" size="md" className="w-full">
                  {t("Create Account", "অ্যাকাউন্ট তৈরি করুন")}
                </LinkButton>
              </>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
