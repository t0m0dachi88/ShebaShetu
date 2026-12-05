"use client";

import React from "react";
import { FlaskConical, ShieldCheck } from "lucide-react";
import { RoleGuard } from "@/components/auth/role-guard";
import { AccountMenu } from "@/components/layout/account-menu";
import { BrandMark } from "@/components/layout/brand-mark";
import { QuickRoleSwitcher } from "@/components/layout/quick-role-switcher";
import { LanguageToggle } from "@/components/ui/language-toggle";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard allowedRole="admin">
      <div className="min-h-screen flex flex-col bg-[var(--surface-canvas)]">
        <header className="sticky top-0 z-40 h-15 bg-[var(--surface-card)]/95 backdrop-blur-md border-b border-[var(--border-default)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <BrandMark href="/admin" compact />
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--surface-elevated)] border border-[var(--border-strong)] text-[var(--color-heading)]">
                <ShieldCheck className="w-3 h-3 text-[var(--color-primary)]" aria-hidden="true" />
                Platform Admin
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

        <main id="main-content" className="flex-1">
          {children}
        </main>
      </div>
    </RoleGuard>
  );
}
