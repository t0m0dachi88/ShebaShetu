"use client";

import React, { Suspense, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Activity,
  ArrowUpRight,
  ClipboardList,
  MessageSquareLock,
  Search,
} from "lucide-react";
import { PageHeader, StatusBadge } from "@/components/ui/primitives";
import { useAuth } from "@/context/auth-context";
import { useDemo } from "@/context/demo-context";
import { useLanguage } from "@/context/language-context";
import { getPrivateConnectConversations } from "@/lib/private-connect";

function BloodHubContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { state } = useDemo();
  const { t } = useLanguage();

  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (!tabParam) return;
    if (tabParam === "safety" || tabParam === "donor") {
      router.replace("/app/blood/safety");
    } else if (tabParam === "connect" || tabParam === "chat") {
      router.replace("/app/blood/chat");
    } else {
      router.replace("/app/blood/find");
    }
  }, [router, searchParams]);

  const myDonorProfile = user
    ? state.bloodDonors.find((d) => d.userId === user.id) ?? null
    : null;
  const threadCount = getPrivateConnectConversations(state.bloodRequest).length;

  const hubItems = [
    {
      href: "/app/blood/find",
      icon: Search,
      title: t("Find Blood", "রক্ত খুঁজুন"),
      description: t(
        "Search voluntary donors and blood banks by blood group.",
        "রক্তের গ্রুপ অনুযায়ী স্বেচ্ছাসেবী দাতা ও ব্লাড ব্যাংক খুঁজুন।"
      ),
      meta: t(
        `${state.bloodDonors.length} donors · ${state.bloodBankResponses.length} banks`,
        `${state.bloodDonors.length} দাতা · ${state.bloodBankResponses.length} ব্যাংক`
      ),
    },
    {
      href: "/app/blood/request",
      icon: ClipboardList,
      title: t("Request & Track", "অনুরোধ ও ট্র্যাক"),
      description: t(
        "Submit an urgent hospital request or inspect 5-step verification.",
        "জরুরি রক্তের অনুরোধ জমা দিন অথবা ৫-ধাপের অগ্রগতি দেখুন।"
      ),
      meta: `${state.bloodRequest.referenceCode} · ${state.bloodRequest.bloodGroup}`,
    },
    {
      href: "/app/blood/safety",
      icon: Activity,
      title: t("Donor & 120-Day Safety", "দাতা ও ১২০-দিন সুরক্ষা"),
      description: t(
        "Opt in as a voluntary donor, update availability, or inspect the 120-day guard.",
        "স্বেচ্ছাসেবী দাতা নিবন্ধন ও ১২০-দিনের সুরক্ষা ট্র্যাকার।"
      ),
      meta: myDonorProfile
        ? t(
            `Registered (${myDonorProfile.bloodGroup})`,
            `নিবন্ধিত (${myDonorProfile.bloodGroup})`
          )
        : t("120d cooldown guard", "১২০ দিন বিরতি সুরক্ষা"),
    },
    {
      href: "/app/blood/chat",
      icon: MessageSquareLock,
      title: t("Private Connect", "প্রাইভেট কানেক্ট"),
      description: t(
        "Message consenting donors privately with phone numbers hidden by default.",
        "সম্মতি ছাড়া ফোন নম্বর গোপন রেখে নিরাপদ চ্যাট।"
      ),
      meta: t(
        `${threadCount} conversation${threadCount === 1 ? "" : "s"}`,
        `${threadCount}টি কথোপকথন`
      ),
    },
  ] as const;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader
        title={t("ShebaSetu Blood", "সেবাসেতু ব্লাড")}
        badge={
          <StatusBadge tone="danger">
            {t("Free Community Service · Zero Fees", "সম্পূর্ণ বিনামূল্যে সেবা")}
          </StatusBadge>
        }
        subtitle={t(
          "Select one focused section below to search donors and blood banks, track hospital requests, manage 120-day donor safety, or chat privately.",
          "দাতা ও ব্লাড ব্যাংক অনুসন্ধান, অনুরোধ ট্র্যাকিং, ১২০-দিনের সুরক্ষা অথবা প্রাইভেট চ্যাটের জন্য যেকোনো একটি বিভাগ নির্বাচন করুন।"
        )}
      />

      {/* Single Structural 2x2 Divided Plane — Zero Floating Card Soup */}
      <section
        aria-label={t("ShebaSetu Blood services", "সেবাসেতু ব্লাড সেবাসমূহ")}
        className="rounded-[12px] border border-[var(--border-default)] bg-[var(--surface-card)] grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 overflow-hidden"
      >
        {hubItems.map((item, idx) => {
          const Icon = item.icon;
          const borderClasses =
            idx === 0
              ? "sm:border-r sm:border-b border-[var(--border-default)]"
              : idx === 1
              ? "sm:border-b border-[var(--border-default)]"
              : idx === 2
              ? "sm:border-r border-[var(--border-default)]"
              : "";

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`group p-5 sm:p-6 flex flex-col justify-between gap-5 hover:bg-[var(--surface-elevated)] transition-colors ${borderClasses}`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="w-9 h-9 rounded-[8px] bg-[#BE1931]/12 text-[#BE1931] dark:text-[#FDA4AF] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-xs text-[var(--color-muted)] group-hover:text-[var(--color-heading)]">
                  <span>{item.meta}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </span>
              </div>

              <div className="space-y-1">
                <h2 className="text-base sm:text-lg font-bold text-[var(--color-heading)]">
                  {item.title}
                </h2>
                <p className="text-xs sm:text-sm leading-relaxed text-[var(--color-body)]">
                  {item.description}
                </p>
              </div>
            </Link>
          );
        })}
      </section>
    </div>
  );
}

export default function PatientBloodHubPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto py-12 text-center text-sm text-[var(--color-muted)]">
          Loading ShebaSetu Blood…
        </div>
      }
    >
      <BloodHubContent />
    </Suspense>
  );
}
