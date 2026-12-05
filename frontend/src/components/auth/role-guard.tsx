"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, Lock } from "lucide-react";
import { LinkButton, PrimaryButton } from "@/components/ui/primitives";
import { useAuth } from "@/context/auth-context";
import { getHomeRouteForRole } from "@/data/demo-accounts";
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
  const { user, hydrated } = useAuth();

  useEffect(() => {
    if (!hydrated) return;
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (user.role !== allowedRole) {
      let target = getHomeRouteForRole(user.role);
      try {
        const pending = window.sessionStorage.getItem("shebasetu_role_redirect");
        if (pending) {
          target = pending;
          window.sessionStorage.removeItem("shebasetu_role_redirect");
        }
      } catch {
        // Ignore storage errors
      }
      window.scrollTo(0, 0);
      router.replace(target);
    }
  }, [hydrated, user, allowedRole, pathname, router]);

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
        <div className="max-w-sm w-full bg-[var(--surface-card)] rounded-[16px] border border-[var(--border-default)] p-6 text-center space-y-4">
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
    const dest = getHomeRouteForRole(user.role);
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--surface-canvas)] p-6">
        <div className="max-w-sm w-full ss-glass-card rounded-[18px] p-6 text-center space-y-4">
          <p className="text-sm font-semibold text-[var(--color-heading)]">
            Opening {ROLE_DISPLAY[user.role]} workspace…
          </p>
          <p className="text-xs text-[var(--color-muted)]">
            Signed in as {user.name}
          </p>
          <PrimaryButton
            size="sm"
            onClick={() => router.replace(dest)}
            className="w-full"
          >
            Continue to {ROLE_DISPLAY[user.role]}
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </PrimaryButton>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
