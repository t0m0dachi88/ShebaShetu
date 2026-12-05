"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, Lock, ShieldAlert } from "lucide-react";
import {
  LinkButton,
  PrimaryButton,
  SecondaryButton,
} from "@/components/ui/primitives";
import { useAuth } from "@/context/auth-context";
import { getHomeRouteForRole, SEEDED_DEMO_ACCOUNTS } from "@/data/demo-accounts";
import type { UserRole } from "@/types/shebasetu";

const ROLE_DISPLAY: Record<UserRole, string> = {
  patient: "Patient / Customer",
  pharmacy: "Pharmacy Portal",
  hospital: "Hospital Verification Officer",
  admin: "Platform Administrator",
};

export function RoleGuard({
  allowedRole,
  children,
}: {
  allowedRole: UserRole;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, hydrated, loginAsAccount } = useAuth();

  useEffect(() => {
    if (hydrated && !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [hydrated, user, pathname, router]);

  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--surface-canvas)] text-sm text-[var(--color-muted)]">
        Loading workspace…
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--surface-canvas)] p-6">
        <div className="max-w-sm w-full bg-white rounded-[16px] border border-[var(--border-default)] p-6 text-center space-y-4">
          <Lock
            className="w-8 h-8 mx-auto text-[var(--color-primary)]"
            aria-hidden="true"
          />
          <h1 className="text-lg font-bold text-[var(--color-heading)]">
            Sign in required
          </h1>
          <p className="text-sm text-[var(--color-body)]">
            Redirecting you to ShebaSetu sign in…
          </p>
          <LinkButton href="/login" variant="primary" className="w-full">
            Go to Sign In
          </LinkButton>
        </div>
      </div>
    );
  }

  if (user.role !== allowedRole) {
    const suggestedDemo = SEEDED_DEMO_ACCOUNTS.find(
      (a) => a.role === allowedRole
    );
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--surface-canvas)] p-6">
        <div className="max-w-md w-full bg-white rounded-[18px] border border-[var(--border-strong)] p-7 space-y-5 shadow-[var(--shadow-md)]">
          <div className="w-11 h-11 rounded-[12px] bg-[var(--status-warning-bg)] text-[var(--status-warning-fg)] flex items-center justify-center">
            <ShieldAlert className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-display text-2xl font-semibold text-[var(--color-heading)]">
              Different role workspace
            </h1>
            <p className="text-sm text-[var(--color-body)] leading-relaxed">
              You&apos;re signed in as <strong>{user.name}</strong> (
              {ROLE_DISPLAY[user.role]}). This section belongs to{" "}
              <strong>{ROLE_DISPLAY[allowedRole]}</strong> accounts.
            </p>
          </div>
          <div className="flex flex-col gap-2.5 pt-1">
            {suggestedDemo ? (
              <PrimaryButton
                onClick={() => {
                  const res = loginAsAccount(suggestedDemo.id);
                  if (res.ok) router.push(res.redirectTo);
                }}
              >
                Switch to {suggestedDemo.name} ({ROLE_DISPLAY[allowedRole]})
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </PrimaryButton>
            ) : null}
            <SecondaryButton
              onClick={() => router.push(getHomeRouteForRole(user.role))}
            >
              Return to my {ROLE_DISPLAY[user.role]} dashboard
            </SecondaryButton>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
