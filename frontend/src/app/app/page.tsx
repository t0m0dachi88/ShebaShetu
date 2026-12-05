"use client";

import React, { Suspense, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, ClipboardList, Droplets, FileScan, Pill } from "lucide-react";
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

  const quickActions = [
    {
      href: "/app/medicines",
      title: t("Find medicine", "ওষুধ খুঁজুন"),
      description: t("Search nearby pharmacy stock", "কাছের ফার্মেসির স্টক খুঁজুন"),
      icon: Pill,
      accent: "teal",
    },
    {
      href: "/app/rx-scan",
      title: t("Upload prescription", "প্রেসক্রিপশন আপলোড"),
      description: t("Review medicines from a photo", "ছবি থেকে ওষুধের তথ্য যাচাই করুন"),
      icon: FileScan,
      accent: "teal",
    },
    {
      href: "/app/blood?tab=discovery",
      title: t("Find blood", "রক্ত খুঁজুন"),
      description: t("Discover donors and blood banks", "রক্তদাতা ও ব্লাড ব্যাংক খুঁজুন"),
      icon: Droplets,
      accent: "blood",
    },
    {
      href: "/app/reservations",
      title: t("My reservations", "আমার রিজার্ভেশন"),
      description: t("Track medicine pickup status", "ওষুধ সংগ্রহের অবস্থা দেখুন"),
      icon: ClipboardList,
      accent: "teal",
    },
  ] as const;

  return (
    <div className="w-full max-w-6xl mx-auto space-y-7">
      <section aria-labelledby="app-hub-heading" className="space-y-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-primary)]">
          {t("Patient workspace", "রোগী সেবা")}
        </p>
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div className="space-y-1.5">
            <h1
              id="app-hub-heading"
              className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-[var(--color-heading)]"
            >
              {t("Choose a service to get started", "শুরু করতে একটি সেবা বেছে নিন")}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--color-body)] max-w-2xl">
              {t(
                "Use the service wheel as your main entry point, or choose a quick action below.",
                "মূল সেবা প্রবেশপথ হিসেবে সার্ভিস হুইল ব্যবহার করুন, অথবা নিচে দ্রুত সেবা বেছে নিন।"
              )}
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="all-services-heading" className="space-y-3">
        <div className="space-y-1">
          <h2 id="all-services-heading" className="text-sm font-bold text-[var(--color-heading)]">
            {t("Explore all services", "সব সেবা দেখুন")}
          </h2>
          <p className="text-xs text-[var(--color-muted)]">
            {t(
              "Choose any segment in the wheel to open the corresponding service.",
              "হুইলের যেকোনো অংশ বেছে নিয়ে সংশ্লিষ্ট সেবায় প্রবেশ করুন।"
            )}
          </p>
        </div>
        <ConcentricServiceHub variant="hub-home" defaultCollapsed={false} />
      </section>

      <section aria-labelledby="quick-actions-heading" className="space-y-3">
        <h2
          id="quick-actions-heading"
          className="text-sm font-bold text-[var(--color-heading)]"
        >
          {t("Quick actions", "দ্রুত সেবা")}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {quickActions.map((action) => {
            const Icon = action.icon;
            const isBlood = action.accent === "blood";

            return (
              <Link
                key={action.href}
                href={action.href}
                className="group min-h-28 rounded-[16px] border border-[var(--border-default)] bg-[var(--surface-card)] p-4 flex flex-col justify-between gap-4 transition-colors hover:border-[var(--color-primary)] hover:bg-[var(--surface-elevated)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={`w-9 h-9 rounded-[11px] flex items-center justify-center shrink-0 ${
                      isBlood
                        ? "bg-[#C81E3A]/10 text-[#E35A72]"
                        : "bg-[var(--surface-tinted)] text-[var(--color-primary)]"
                    }`}
                  >
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <ArrowRight className="w-4 h-4 text-[var(--color-muted)] transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </div>
                <div className="space-y-0.5">
                  <h3 className="text-sm font-bold text-[var(--color-heading)]">
                    {action.title}
                  </h3>
                  <p className="text-[11px] leading-relaxed text-[var(--color-muted)]">
                    {action.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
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
