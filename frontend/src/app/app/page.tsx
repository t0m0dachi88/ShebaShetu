"use client";

import React, { Suspense, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight, ClipboardList, Droplets, FileScan, Pill } from "lucide-react";
import { ConcentricServiceHub } from "@/components/hub/concentric-service-hub";
import { useLanguage } from "@/context/language-context";

function PatientAppHomeHubInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useLanguage();

  /* Preserve legacy /app?q=... or /app?rx=1 deep links by forwarding to /app/medicines. */
  useEffect(() => {
    if (!searchParams) return;
    const hasSearchQuery =
      searchParams.has("q") ||
      searchParams.has("rx") ||
      searchParams.has("source") ||
      searchParams.has("sort") ||
      searchParams.has("area");

    if (hasSearchQuery) {
      router.replace(`/app/medicines?${searchParams.toString()}`);
    }
  }, [router, searchParams]);

  const quickEntries = [
    {
      href: "/app/medicines",
      title: t("Medicines", "ওষুধ খুঁজুন"),
      sub: t("Nearby pharmacy stock", "নিকটস্থ ফার্মেসি স্টক"),
      icon: Pill,
      blood: false,
    },
    {
      href: "/app/rx-scan",
      title: t("Upload Prescription", "প্রেসক্রিপশন আপলোড"),
      sub: t("Handwriting assist", "হাতের লেখা পাঠ সহায়তা"),
      icon: FileScan,
      blood: false,
    },
    {
      href: "/app/blood",
      title: t("Blood Network", "ব্লাড নেটওয়ার্ক"),
      sub: t("Donors & blood banks", "দাতা ও ব্লাড ব্যাংক"),
      icon: Droplets,
      blood: true,
    },
    {
      href: "/app/reservations",
      title: t("Pickups", "সংগ্রহ ট্র্যাকিং"),
      sub: t("5-step counter status", "কাউন্টার স্ট্যাটাস"),
      icon: ClipboardList,
      blood: false,
    },
  ] as const;

  return (
    <div className="w-full max-w-5xl mx-auto space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--color-heading)]">
          {t("ShebaSetu Workspace", "সেবাসেতু ওয়ার্কস্পেস")}
        </h1>
        <p className="text-xs sm:text-sm text-[var(--color-muted)]">
          {t(
            "Select any segment on the service dial or open a workspace directly.",
            "ডায়ালের যেকোনো অংশে ক্লিক করুন অথবা নিচে সরাসরি সেবা খুলুন।"
          )}
        </p>
      </div>

      <ConcentricServiceHub variant="hub-home" />

      {/* Flat Structural Entry Strip — Single Divided Plane, Zero Card-Grid Clutter */}
      <nav
        aria-label={t("Direct workspace shortcuts", "সরাসরি সেবা সংযোগ")}
        className="rounded-[12px] border border-[var(--border-default)] bg-[var(--surface-card)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-default)] overflow-hidden"
      >
        {quickEntries.map((entry) => {
          const Icon = entry.icon;
          return (
            <Link
              key={entry.href}
              href={entry.href}
              className="group px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-[var(--surface-elevated)] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    entry.blood
                      ? "text-[#BE1931] dark:text-[#FDA4AF]"
                      : "text-[var(--color-primary)]"
                  }`}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[var(--color-heading)] truncate">
                    {entry.title}
                  </p>
                  <p className="text-xs text-[var(--color-muted)] truncate">
                    {entry.sub}
                  </p>
                </div>
              </div>
              <ArrowUpRight
                className="w-4 h-4 text-[var(--color-muted)] group-hover:text-[var(--color-heading)] shrink-0 transition-colors"
                aria-hidden="true"
              />
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export default function PatientAppHomeHubPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-sm text-[var(--color-muted)]">
          Loading ShebaSetu Hub…
        </div>
      }
    >
      <PatientAppHomeHubInner />
    </Suspense>
  );
}
