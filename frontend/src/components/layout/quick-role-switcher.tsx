"use client";

import React, { Suspense } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { useLanguage } from "@/context/language-context";
import { cn } from "@/lib/utils";

type QuickRoleOption = {
  id: string;
  accountId: string;
  targetHref: string;
  labelEn: string;
  labelBn: string;
};

const QUICK_ROLES: QuickRoleOption[] = [
  {
    id: "customer",
    accountId: "usr-patient-1",
    targetHref: "/app",
    labelEn: "Customer / Seeker",
    labelBn: "রোগী / ওষুধ ও রক্ত অনুসন্ধান",
  },
  {
    id: "donor",
    accountId: "usr-patient-1",
    targetHref: "/app/blood/safety",
    labelEn: "Voluntary Donor (4-Mo Safe)",
    labelBn: "স্বেচ্ছাসেবী রক্তদাতা (৪-মাস সুরক্ষা)",
  },
  {
    id: "pharmacy-digital",
    accountId: "usr-pharma-1",
    targetHref: "/pharmacy",
    labelEn: "Pharmacy Portal (Digital)",
    labelBn: "ফার্মেসি পোর্টাল (ডিজিটাল)",
  },
  {
    id: "pharmacy-paper",
    accountId: "usr-pharma-3",
    targetHref: "/pharmacy",
    labelEn: "Pharmacy (Paper Transition)",
    labelBn: "ফার্মেসি (খাতা রূপান্তর)",
  },
  {
    id: "hospital",
    accountId: "usr-hospital-1",
    targetHref: "/hospital",
    labelEn: "Hospital / Blood Bank",
    labelBn: "হাসপাতাল / ব্লাড ব্যাংক",
  },
  {
    id: "admin",
    accountId: "usr-admin-1",
    targetHref: "/admin",
    labelEn: "Platform Admin",
    labelBn: "প্ল্যাটফর্ম অ্যাডমিন",
  },
];

function QuickRoleSwitcherInner({ className }: { className?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { user, loginAsAccount } = useAuth();
  const { t } = useLanguage();

  const currentTab = searchParams?.get("tab");

  let selectedValue = "customer";
  if (user?.role === "pharmacy") {
    selectedValue =
      user.id === "usr-pharma-3" ? "pharmacy-paper" : "pharmacy-digital";
  } else if (user?.role === "hospital") {
    selectedValue = "hospital";
  } else if (user?.role === "admin") {
    selectedValue = "admin";
  } else if (
    pathname?.startsWith("/app/blood/safety") ||
    (pathname?.startsWith("/app/blood") && currentTab === "safety")
  ) {
    selectedValue = "donor";
  } else if (!user) {
    selectedValue = "guest";
  }

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const nextId = e.target.value;
    if (nextId === "guest") return;
    const chosen = QUICK_ROLES.find((r) => r.id === nextId);
    if (!chosen) return;

    try {
      window.sessionStorage.setItem(
        "shebasetu_role_redirect",
        chosen.targetHref
      );
    } catch {
      // Ignore storage errors
    }

    if (!user || user.id !== chosen.accountId) {
      loginAsAccount(chosen.accountId);
    }
    window.scrollTo(0, 0);
    router.push(chosen.targetHref);
  };

  return (
    <div className={cn("inline-flex items-center", className)}>
      <label htmlFor="ss-quick-role-select" className="sr-only">
        {t("Switch interactive demo role", "ডেমো ভূমিকা পরিবর্তন করুন")}
      </label>
      <select
        id="ss-quick-role-select"
        value={selectedValue}
        onChange={handleChange}
        aria-label={t("Switch interactive demo role", "ডেমো ভূমিকা পরিবর্তন করুন")}
        className="h-9 max-w-[11rem] sm:max-w-[13.5rem] rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] px-2.5 text-xs font-semibold text-[var(--color-heading)] hover:bg-[var(--surface-elevated)] focus:border-[var(--color-primary)] transition-colors truncate"
      >
        {!user ? (
          <option value="guest">
            {t("Demo Role…", "ডেমো ভূমিকা…")}
          </option>
        ) : null}
        {QUICK_ROLES.map((opt) => (
          <option key={opt.id} value={opt.id}>
            {t(opt.labelEn, opt.labelBn)}
          </option>
        ))}
      </select>
    </div>
  );
}

export function QuickRoleSwitcher({ className }: { className?: string }) {
  return (
    <Suspense
      fallback={
        <div
          aria-hidden="true"
          className="h-9 w-36 rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-card)]"
        />
      }
    >
      <QuickRoleSwitcherInner className={className} />
    </Suspense>
  );
}
