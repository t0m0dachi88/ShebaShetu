"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { getHomeRouteForRole } from "@/data/demo-accounts";

export default function LegacyDemoRedirectPage() {
  const router = useRouter();
  const { user, hydrated } = useAuth();

  useEffect(() => {
    if (!hydrated) return;
    if (user) {
      router.replace(getHomeRouteForRole(user.role));
    } else {
      router.replace("/login");
    }
  }, [hydrated, user, router]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center text-sm text-[var(--color-muted)]">
      Opening ShebaSetu sign in…
    </div>
  );
}
