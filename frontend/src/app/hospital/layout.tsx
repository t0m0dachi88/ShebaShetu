"use client";

import React from "react";
import { FlaskConical, HeartPulse } from "lucide-react";
import { RoleGuard } from "@/components/auth/role-guard";
import { AccountMenu } from "@/components/layout/account-menu";
import { BrandMark } from "@/components/layout/brand-mark";
import { QuickRoleSwitcher } from "@/components/layout/quick-role-switcher";
import { LanguageToggle } from "@/components/ui/language-toggle";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export default function HospitalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard allowedRole="hospital">
      <div className="min-h-screen flex flex-col bg-[var(--surface-canvas)]">
        <header className="sticky top-0 z-40 h-14 bg-[var(--surface-card)] border-b border-[var(--border-default)]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <BrandMark href="/hospital" compact />
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-semibold bg-[#BE1931]/12 text-[#BE1931] dark:text-[#FDA4AF]">
                <HeartPulse className="w-3 h-3" aria-hidden="true" />
                Hospital Desk
              </span>
              <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-[var(--surface-subtle)] border border-[var(--border-default)] text-[var(--color-muted)]">
                Demo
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

        <main
          id="main-content"
          className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8"
        >
          {children}
        </main>
      </div>
    </RoleGuard>
  );
}
