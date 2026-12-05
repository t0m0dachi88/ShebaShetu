"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  ArrowLeft,
  Check,
  ClipboardList,
  Clock,
  MessageSquareLock,
  Search,
} from "lucide-react";
import { useLanguage } from "@/context/language-context";
import { cn } from "@/lib/utils";
import type { BloodGroup, BloodRequestStatus } from "@/types/shebasetu";

export const BLOOD_GROUPS: BloodGroup[] = [
  "O+",
  "O-",
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
];

export function cleanDonorName(displayName: string) {
  return displayName.replace(" (Consenting Voluntary Donor)", "");
}

export function cleanFacilityName(facilityName: string) {
  return facilityName.replace(" (Demo Facility)", "");
}

const BLOOD_NAV_ITEMS = [
  {
    href: "/app/blood/find",
    labelEn: "Find Blood",
    labelBn: "রক্ত খুঁজুন",
    icon: Search,
  },
  {
    href: "/app/blood/request",
    labelEn: "Request & Track",
    labelBn: "অনুরোধ ও ট্র্যাক",
    icon: ClipboardList,
  },
  {
    href: "/app/blood/safety",
    labelEn: "Donor & 120d Safety",
    labelBn: "দাতা ও ১২০-দিন সুরক্ষা",
    icon: Activity,
  },
  {
    href: "/app/blood/chat",
    labelEn: "Private Chat",
    labelBn: "প্রাইভেট চ্যাট",
    icon: MessageSquareLock,
  },
] as const;

export function BloodSubpageHeader({
  eyebrowEn,
  eyebrowBn,
  titleEn,
  titleBn,
  subtitleEn,
  subtitleBn,
  backHref = "/app/blood",
  backLabelEn = "Blood Hub",
  backLabelBn = "ব্লাড হাব",
  rightAction,
}: {
  eyebrowEn: string;
  eyebrowBn: string;
  titleEn: string;
  titleBn: string;
  subtitleEn?: string;
  subtitleBn?: string;
  backHref?: string;
  backLabelEn?: string;
  backLabelBn?: string;
  rightAction?: React.ReactNode;
}) {
  const pathname = usePathname();
  const { t } = useLanguage();

  return (
    <header className="space-y-4">
      {/* Compact Top Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <Link
          href={backHref}
          className="min-h-9 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-xs font-semibold whitespace-nowrap bg-[var(--surface-card)] border border-[var(--border-strong)] text-[var(--color-heading)] hover:bg-[var(--surface-elevated)] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          {t(backLabelEn, backLabelBn)}
        </Link>

        <nav
          aria-label={t("Blood module sections", "ব্লাড মডিউল বিভাগ")}
          className="flex items-center gap-1 overflow-x-auto rounded-[12px] bg-[var(--surface-card)] border border-[var(--border-default)] p-1"
        >
          {BLOOD_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "min-h-8 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] text-xs font-semibold whitespace-nowrap transition-colors",
                  active
                    ? "bg-[#C81E3A] text-white"
                    : "text-[var(--color-muted)] hover:text-[var(--color-heading)] hover:bg-[var(--surface-elevated)]"
                )}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t(item.labelEn, item.labelBn)}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Focused Page Title — No Eyebrow Above Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border-default)]">
        <div className="space-y-0.5">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--color-heading)]">
            {t(titleEn, titleBn)}
          </h1>
          {subtitleEn && subtitleBn ? (
            <p className="text-xs sm:text-sm text-[var(--color-muted)] max-w-2xl">
              {t(subtitleEn, subtitleBn)}
            </p>
          ) : null}
        </div>
        {rightAction ? <div className="shrink-0">{rightAction}</div> : null}
      </div>
    </header>
  );
}

export function BloodProgressStepper({
  status,
  verified,
}: {
  status: BloodRequestStatus;
  verified: boolean;
}) {
  const { t } = useLanguage();
  const isDiscoveryRunning = [
    "Searching",
    "Responses received",
    "Coordination underway",
    "Fulfilled",
  ].includes(status);
  const isCoordinating = ["Coordination underway", "Fulfilled"].includes(
    status
  );
  const isFulfilled = status === "Fulfilled";

  const milestones: {
    key: string;
    label: string;
    stepState: "done" | "pending_verification" | "upcoming";
  }[] = [
    {
      key: "submitted",
      label: t("Submitted", "অনুরোধ জমা"),
      stepState: "done",
    },
    {
      key: "verification",
      label: verified
        ? t("Hospital verified", "হাসপাতাল যাচাইকৃত")
        : t("Pending verification", "যাচাই অপেক্ষমাণ"),
      stepState: verified ? "done" : "pending_verification",
    },
    {
      key: "matching",
      label: t("Matching", "দাতা অনুসন্ধান"),
      stepState: isDiscoveryRunning ? "done" : "upcoming",
    },
    {
      key: "coordinating",
      label: t("Coordinating", "সমন্বয় চলছে"),
      stepState: isCoordinating ? "done" : "upcoming",
    },
    {
      key: "fulfilled",
      label: t("Fulfilled", "সম্পন্ন"),
      stepState: isFulfilled ? "done" : "upcoming",
    },
  ];

  const activeIdx = milestones.findLastIndex((m) => m.stepState === "done");

  return (
    <ol
      aria-label={t("Blood request progress", "রক্তের অনুরোধের অগ্রগতি")}
      className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-2"
    >
      {milestones.map((m, idx) => {
        const isDone = m.stepState === "done";
        const isPendingVerif = m.stepState === "pending_verification";

        return (
          <li key={m.key} className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-1.5">
              <span
                className={cn(
                  "w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 border",
                  isDone
                    ? "bg-[#C81E3A] border-[#C81E3A] text-white"
                    : isPendingVerif
                    ? "bg-[var(--status-warning-bg)] border-[var(--status-warning-border)] text-[var(--status-warning-fg)]"
                    : "border-[var(--border-strong)] text-[var(--color-muted)]"
                )}
                aria-hidden="true"
              >
                {isDone ? (
                  <Check className="w-3 h-3" />
                ) : isPendingVerif ? (
                  <Clock className="w-3 h-3" />
                ) : (
                  idx + 1
                )}
              </span>
              {idx < milestones.length - 1 ? (
                <span
                  className={cn(
                    "hidden sm:block h-0.5 flex-1 rounded-full",
                    idx < activeIdx
                      ? isPendingVerif || (!verified && idx === 0)
                        ? "bg-amber-500/60"
                        : "bg-[#C81E3A]"
                      : "bg-[var(--border-default)]"
                  )}
                  aria-hidden="true"
                />
              ) : null}
            </div>
            {isPendingVerif ? (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap bg-[var(--status-warning-bg)] text-[var(--status-warning-fg)] border border-[var(--status-warning-border)]">
                {m.label}
              </span>
            ) : (
              <p
                className={cn(
                  "text-[11px] leading-tight whitespace-nowrap truncate",
                  isDone
                    ? "font-semibold text-[var(--color-heading)]"
                    : "text-[var(--color-muted)]"
                )}
              >
                {m.label}
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
}
