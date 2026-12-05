"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CalendarRange,
  Check,
  Database,
  FileScan,
  Globe2,
  HeartHandshake,
  Lock,
  ShieldCheck,
  Sparkles,
  Store,
} from "lucide-react";
import { ConcentricServiceHub } from "@/components/hub/concentric-service-hub";
import { LinkButton, StatusBadge } from "@/components/ui/primitives";
import { useLanguage } from "@/context/language-context";
import { SUBSCRIPTION_PLANS } from "@/data/subscription-plans";
import { cn, formatBDT } from "@/lib/utils";

export default function LandingPage() {
  const { t } = useLanguage();

  return (
    <div>
      {/* 1. HERO + PRIMARY INTERACTIVE SERVICE NAVIGATION WHEEL */}
      <section className="surface-hero-mesh border-b border-[var(--border-default)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 space-y-10">
          <div className="max-w-3xl mx-auto text-center space-y-5">
            <p className="text-xs sm:text-sm font-semibold text-[var(--color-primary)]">
              <span translate="no">সেবাসেতু</span> ·{" "}
              {t(
                "One Bridge. Connected Healthcare. · Pharma, Blood & Rescue",
                "এক সেতুতে, সব স্বাস্থ্যসেবা · ফার্মা, ব্লাড ও রেসকিউ"
              )}
            </p>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold text-[var(--color-heading)] leading-[1.08]">
              {t(
                "Healthcare access, made simpler.",
                "স্বাস্থ্যসেবা এখন আরও সহজ ও সংযুক্ত।"
              )}
            </h1>

            <p className="text-base sm:text-lg text-[var(--color-body)] leading-relaxed max-w-2xl mx-auto">
              {t(
                "A bilingual web and mobile platform connecting people in Bangladesh with nearby pharmacies, free hospital-verified blood coordination, and verified ambulances — built around real-time inventory, AI-assisted scanning with human review, and privacy-first design.",
                "বাংলাদেশের মানুষের জন্য দ্বিভাষিক ওয়েব ও মোবাইল প্ল্যাটফর্ম—যা নিকটস্থ ফার্মেসি, বিনামূল্যে হাসপাতাল-যাচাইকৃত রক্ত সমন্বয় এবং যাচাইকৃত অ্যাম্বুলেন্সকে এক সেতুতে যুক্ত করে।"
              )}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <LinkButton href="#service-navigation-wheel" variant="primary" size="lg">
                {t("Choose a Service", "একটি সেবা বেছে নিন")}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </LinkButton>
              <LinkButton href="/login" variant="secondary" size="lg">
                {t("Demo Accounts", "ডেমো অ্যাকাউন্ট")}
              </LinkButton>
            </div>
          </div>

          {/* Primary service entry point: keep the interactive wheel visible on the homepage. */}
          <div
            id="service-navigation-wheel"
            className="max-w-5xl mx-auto scroll-mt-24 space-y-3"
          >
            <div className="text-center space-y-1.5">
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-[var(--color-heading)]">
                {t("Choose a service to get started", "শুরু করতে একটি সেবা বেছে নিন")}
              </h2>
              <p className="text-xs sm:text-sm text-[var(--color-muted)]">
                {t(
                  "Select any segment in the wheel to open that service directly.",
                  "হুইলের যেকোনো অংশ নির্বাচন করে সরাসরি সেই সেবায় প্রবেশ করুন।"
                )}
              </p>
            </div>
            <ConcentricServiceHub variant="landing" />
          </div>

          {/* v2.0 Core Commitments Strip */}
          <dl className="max-w-5xl mx-auto pt-5 border-t border-[var(--paper-border)] grid grid-cols-1 sm:grid-cols-3 gap-5 text-xs text-center sm:text-left">
            <div>
              <dt className="font-bold text-[var(--color-heading)] text-sm">
                {t(
                  "Flat monthly Pharma tiers · Zero buyer fee",
                  "নির্দিষ্ট মাসিক সাবস্ক্রিপশন · গ্রাহক ফি শূন্য"
                )}
              </dt>
              <dd className="mt-1 text-[var(--color-muted)] leading-snug">
                {t(
                  "Reserve online, collect in person, and pay the pharmacy directly. Flat BDT 500–1,000 pharmacy tiers never depend on sales volume or affect search ranking.",
                  "অনলাইনে রিজার্ভ করে ফার্মেসি কাউন্টারে সরাসরি পরিশোধ করুন। ৫০০–১,০০০ টাকার নির্দিষ্ট মাসিক প্ল্যান বিক্রির পরিমাণের ওপর নির্ভর করে না।"
                )}
              </dd>
            </div>
            <div>
              <dt className="font-bold text-[var(--color-heading)] text-sm">
                {t(
                  "CNN Rx & register scan + real-time stock",
                  "ডিপ-লার্নিং স্ক্যান ও রিয়েল-টাইম স্টক"
                )}
              </dt>
              <dd className="mt-1 text-[var(--color-muted)] leading-snug">
                {t(
                  "Deep-learning recognition flags uncertain handwriting instead of guessing, with mandatory human confirmation and atomic stock synchronization.",
                  "অস্পষ্ট হাতের লেখা অনুমান না করে ফ্ল্যাগ করে এবং মানব যাচাইয়ের মাধ্যমে রিয়েল-টাইম স্টক আপডেট রাখে।"
                )}
              </dd>
            </div>
            <div>
              <dt className="font-bold text-[var(--color-heading)] text-sm">
                {t(
                  "Free Blood network · 120-day safety",
                  "বিনামূল্যে ব্লাড নেটওয়ার্ক · ১২০ দিন সুরক্ষা"
                )}
              </dt>
              <dd className="mt-1 text-[var(--color-muted)] leading-snug">
                {t(
                  "Hospital-verified requests, parallel donor & blood-bank discovery, 120-day post-donation cooldown, and Private Connect chat with mutual phone consent.",
                  "হাসপাতাল যাচাইকৃত রিকোয়েস্ট, দাতা ও ব্লাড ব্যাংক অনুসন্ধান, ১২০ দিনের বিরতি এবং সম্মতিভিত্তিক প্রাইভেট চ্যাট।"
                )}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* 2. THREE INITIAL SERVICE AREAS (PHARMA, BLOOD, RESCUE) + FUTURE EXPANSION */}
      <section className="py-16 lg:py-22 bg-[var(--paper-canvas)] border-b border-[var(--border-default)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--color-heading)] leading-tight">
                {t(
                  "Three initial service areas, one connected bridge",
                  "তিনটি প্রাথমিক সেবা, একটি সংযুক্ত প্ল্যাটফর্ম"
                )}
              </h2>
              <p className="mt-2.5 text-base text-[var(--color-body)]">
                {t(
                  "The initial platform unites Pharma, Blood, and Rescue across a customer app, provider portals, and operations admin. ICU/CCU bed tracking (ShebaSetu Care) remains future expansion.",
                  "প্রাথমিক সংস্করণে ফার্মা, ব্লাড ও রেসকিউ একত্রিত রয়েছে। হাসপাতাল ICU/CCU ট্র্যাকিং (সেবাসেতু কেয়ার) ভবিষ্যৎ সম্প্রসারণের জন্য রাখা হয়েছে।"
                )}
              </p>
            </div>
            <LinkButton href="/solutions" variant="secondary" size="sm">
              {t("Full platform architecture", "সম্পূর্ণ আর্কিটেকচার")}
            </LinkButton>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* ShebaSetu Pharma */}
            <div className="lg:col-span-7 surface-ocean-rich text-white rounded-[20px] p-7 sm:p-9 flex flex-col justify-between gap-8 shadow-[var(--shadow-md)]">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#6EE7B7]">
                  <Store className="w-4 h-4" aria-hidden="true" />
                  {t(
                    "Service Area 1 · Commercial SaaS Foundation",
                    "সেবা ১ · বাণিজ্যিক ভিত্তি"
                  )}
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white">
                  {t("ShebaSetu Pharma", "সেবাসেতু ফার্মা")}
                </h3>
                <p className="text-sm sm:text-base text-white/80 leading-relaxed max-w-xl">
                  {t(
                    "Search by brand, generic name, or deep-learning prescription photo scan. Compare exact same-product prices across nearby licensed pharmacies, reserve for in-person pickup with zero buyer fee, and help neighbourhood pharmacies digitize paper registers and record counter sales via barcode or QR.",
                    "ব্র্যান্ড, জেনেরিক বা প্রেসক্রিপশন ছবি থেকে ওষুধ খুঁজুন। একই মাত্রা ও প্যাকের মূল্য তুলনা করে সরাসরি সংগ্রহের জন্য রিজার্ভ করুন। ফার্মেসিগুলো খাতা ডিজিটাইজ ও বারকোড/QR দিয়ে কাউন্টার বিক্রি রেকর্ড করতে পারে।"
                  )}
                </p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-white/85 pt-1">
                  {[
                    t(
                      "Real-time digital stock + temporary manual confirmation & SmartRequest",
                      "রিয়েল-টাইম ডিজিটাল স্টক + ম্যানুয়াল যাচাই ও SmartRequest"
                    ),
                    t(
                      "CNN prescription & paper-register scanning with confidence flags",
                      "ডিপ-লার্নিং প্রেসক্রিপশন ও খাতা স্ক্যানিং (মানব যাচাইসহ)"
                    ),
                    t(
                      "Atomic stock sync: Available → Reserved → Physical",
                      "অ্যাটমিক স্টক সিঙ্ক: Available → Reserved → Physical"
                    ),
                    t(
                      "No online payment or delivery in v1 — pay pharmacy directly",
                      "প্রাথমিক সংস্করণে অনলাইন পেমেন্ট বা ডেলিভারি নেই"
                    ),
                  ].map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <Check
                        className="w-3.5 h-3.5 text-[#6EE7B7] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-3">
                <LinkButton href="/app" variant="primary">
                  {t("Open Patient App", "রোগী অ্যাপ খুলুন")}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </LinkButton>
                <Link
                  href="/app/rx-scan"
                  className="inline-flex items-center justify-center gap-2 h-10 px-4 text-sm font-semibold rounded-[11px] bg-white/12 hover:bg-white/20 text-white border border-white/20 transition-colors"
                >
                  <FileScan className="w-4 h-4" aria-hidden="true" />
                  {t("Upload Prescription", "প্রেসক্রিপশন আপলোড")}
                </Link>
                <Link
                  href="/pharmacy"
                  className="inline-flex items-center justify-center gap-2 h-10 px-4 text-sm font-semibold rounded-[11px] bg-white/12 hover:bg-white/20 text-white border border-white/20 transition-colors"
                >
                  {t("Pharmacy Portal", "ফার্মেসি পোর্টাল")}
                </Link>
              </div>
            </div>

            {/* ShebaSetu Blood */}
            <div className="lg:col-span-5 surface-blood-panel rounded-[20px] p-7 sm:p-9 flex flex-col justify-between gap-8">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#C81E3A] dark:text-[#FB7185]">
                  <HeartHandshake className="w-4 h-4" aria-hidden="true" />
                  {t(
                    "Service Area 2 · 100% Free Community Service",
                    "সেবা ২ · সম্পূর্ণ বিনামূল্যে কমিউনিটি সেবা"
                  )}
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--color-heading)]">
                  {t("ShebaSetu Blood", "সেবাসেতু ব্লাড")}
                </h3>
                <p className="text-sm sm:text-base text-[var(--color-body)] leading-relaxed">
                  {t(
                    "Parallel dual-source discovery across consenting voluntary donors and participating blood banks, backed by hospital verification, Private Connect in-app chat (phone numbers never public; mutual consent only), and a 120-day post-donation cooldown.",
                    "সম্মতিপ্রাপ্ত স্বেচ্ছাসেবী রক্তদাতা ও ব্লাড ব্যাংকে একসাথে অনুসন্ধান, হাসপাতাল যাচাই, ১২০ দিনের বিরতি এবং প্রাইভেট কানেক্ট চ্যাট (উভয় সম্মতি ছাড়া নম্বর গোপন)।"
                  )}
                </p>
                <ul className="space-y-1.5 text-xs text-[var(--color-body)] pt-1">
                  {[
                    t(
                      "Zero fees, zero commissions — donor data is never sold",
                      "কোনো ফি বা কমিশন নেই — দাতার তথ্য কখনো বিক্রি হয় না"
                    ),
                    t(
                      "120-day automatic cooldown after hospital-confirmed donation",
                      "হাসপাতাল নিশ্চিত রক্তদানের পর ১২০ দিনের স্বয়ংক্রিয় বিরতি"
                    ),
                    t(
                      "Medical eligibility always decided by authorized facilities",
                      "চূড়ান্ত চিকিৎসা যোগ্যতা কেবল অনুমোদিত চিকিৎসকরাই নির্ধারণ করেন"
                    ),
                  ].map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <Check
                        className="w-3.5 h-3.5 text-[#C81E3A] dark:text-[#FB7185] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <Link
                  href="/app/blood?tab=discovery"
                  className="inline-flex items-center justify-center gap-2 h-10 px-4 text-sm font-semibold rounded-[11px] bg-[#C81E3A] hover:bg-[#A61730] text-white transition-colors"
                >
                  {t("Explore Blood Network", "ব্লাড নেটওয়ার্ক দেখুন")}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/app/blood?tab=safety"
                  className="inline-flex items-center justify-center gap-1.5 h-10 px-3.5 text-xs font-semibold rounded-[11px] border border-[var(--border-strong)] bg-[var(--surface-card)] text-[var(--color-heading)] hover:bg-[var(--surface-elevated)] transition-colors"
                >
                  <ShieldCheck
                    className="w-3.5 h-3.5 text-[#FB7185]"
                    aria-hidden="true"
                  />
                  {t("120-Day Safety", "১২০-দিন সুরক্ষা")}
                </Link>
              </div>
            </div>
          </div>

          {/* Future Plans (Delivery Services & In-App Payments) + Future Institutional Expansion (Care) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-[16px] bg-[var(--surface-card)] border border-[var(--border-default)] p-6 flex items-start justify-between gap-4">
              <div className="space-y-1.5">
                <p className="text-xs font-bold text-[#B45309] dark:text-[#FBBF24] inline-flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  {t(
                    "Future Plans · Post-Pilot Roadmap",
                    "ভবিষ্যৎ পরিকল্পনা · পাইলট পরবর্তী ধাপ"
                  )}
                </p>
                <h3 className="text-base sm:text-lg font-bold text-[var(--color-heading)]">
                  {t(
                    "Delivery Services & In-App Payments",
                    "হোম ডেলিভারি ও ইন-অ্যাপ পেমেন্ট"
                  )}
                </h3>
                <p className="text-sm text-[var(--color-body)] leading-relaxed">
                  {t(
                    "Doorstep medicine delivery from verified neighbourhood pharmacies and optional MFS/card in-app checkout are planned right after the 8-week in-person pickup pilot validates stock accuracy.",
                    "৮-সপ্তাহের পাইলটে স্টক নির্ভুলতা নিশ্চিত হওয়ার পর যাচাইকৃত ফার্মেসি থেকে হোম ডেলিভারি এবং ইন-অ্যাপ MFS/কার্ড পেমেন্ট চালু করা হবে।"
                  )}
                </p>
              </div>
              <Link
                href="/app/future-plans"
                className="text-xs font-bold text-[var(--color-primary)] hover:underline whitespace-nowrap shrink-0 mt-1"
              >
                {t("View Future Plans →", "ভবিষ্যৎ পরিকল্পনা →")}
              </Link>
            </div>

            <div className="rounded-[16px] bg-[var(--surface-elevated)] border border-[var(--border-default)] p-6 space-y-1.5">
              <p className="text-xs font-bold text-[var(--color-muted)] inline-flex items-center gap-1.5">
                <Building2 className="w-4 h-4" aria-hidden="true" />
                {t(
                  "Future Expansion Only · Postponed",
                  "ভবিষ্যৎ সম্প্রসারণ · স্থগিত"
                )}
              </p>
              <h3 className="text-base sm:text-lg font-bold text-[var(--color-heading)]">
                {t("ShebaSetu Care (ICU / CCU)", "সেবাসেতু কেয়ার (ICU / CCU)")}
              </h3>
              <p className="text-sm text-[var(--color-body)] leading-relaxed">
                {t(
                  "ICU/CCU and hospital bed tracking, online medicine payment, delivery fleets, and automated blood-bank inventory sync are explicitly scoped for future expansion after the initial release.",
                  "ICU/CCU বেড ট্র্যাকিং, অনলাইন পেমেন্ট, ডেলিভারি এবং স্বয়ংক্রিয় ব্লাড ব্যাংক ইনভেন্টরি সিঙ্ক পরবর্তী সম্প্রসারণের জন্য নির্ধারিত।"
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FLAT MONTHLY PHARMA SUBSCRIPTIONS (v2.0 BUSINESS MODEL) */}
      <section className="py-16 lg:py-22 bg-[var(--surface-warm)] border-b border-[var(--paper-border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <StatusBadge tone="teal">
                {t(
                  "Pharma Business Model · Flat Monthly SaaS",
                  "ফার্মা বিজনেস মডেল · নির্দিষ্ট মাসিক সাবস্ক্রিপশন"
                )}
              </StatusBadge>
              <h2 className="font-display mt-3 text-3xl sm:text-4xl font-semibold text-[var(--color-heading)] leading-tight">
                {t(
                  "Predictable flat monthly tiers for neighbourhood pharmacies",
                  "পাড়ার ফার্মেসিগুলোর জন্য সহজ ও নির্দিষ্ট মাসিক প্ল্যান"
                )}
              </h2>
              <p className="mt-2.5 text-base text-[var(--color-body)]">
                {t(
                  "Pricing is set strictly by tier — never by completed sales volume. Zero per-order commission, zero customer platform fee, and subscription tier never influences search ranking.",
                  "মূল্য সম্পূর্ণ প্ল্যানভিত্তিক—বিক্রির পরিমাণের ওপর নির্ভরশীল নয়। কোনো কমিশন বা গ্রাহক ফি নেই এবং সাবস্ক্রিপশন কখনো সার্চ র‍্যাঙ্কিং প্রভাবিত করে না।"
                )}
              </p>
            </div>
            <LinkButton href="/pharmacy/subscription" variant="secondary" size="sm">
              {t("Test plan switcher in demo", "ডেমোতে প্ল্যান পরীক্ষা করুন")}
            </LinkButton>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SUBSCRIPTION_PLANS.map((plan) => (
              <div
                key={plan.id}
                className={cn(
                  "rounded-[18px] p-6 flex flex-col justify-between gap-6 border",
                  plan.highlighted
                    ? "bg-[var(--surface-card)] border-[var(--color-primary)] shadow-[var(--shadow-sm)]"
                    : "bg-[var(--surface-card)] border-[var(--border-default)]"
                )}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-bold text-[var(--color-heading)]">
                      {plan.name}
                    </h3>
                    {plan.highlighted ? (
                      <StatusBadge tone="teal">
                        {t("Analytics Tier", "অ্যানালিটিক্স")}
                      </StatusBadge>
                    ) : plan.id === "premium" ? (
                      <StatusBadge tone="info">
                        {t("ML Demand", "ML চাহিদা")}
                      </StatusBadge>
                    ) : (
                      <StatusBadge tone="neutral">
                        {t("Primary Setup", "প্রাথমিক সেটআপ")}
                      </StatusBadge>
                    )}
                  </div>

                  <div>
                    <p className="text-3xl font-extrabold text-[var(--color-heading)] tabular-nums">
                      {formatBDT(plan.monthlyPriceBDT)}
                      <span className="text-sm font-medium text-[var(--color-muted)]">
                        {" "}
                        / {t("month", "মাস")}
                      </span>
                    </p>
                    <p className="mt-1.5 text-xs text-[var(--color-body)] leading-relaxed">
                      {plan.tagline}
                    </p>
                  </div>

                  <ul className="space-y-2 pt-3 border-t border-[var(--border-default)] text-xs sm:text-sm text-[var(--color-body)]">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <Check
                          className="w-4 h-4 text-[var(--color-primary)] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <p className="text-[11px] text-[var(--color-muted)] pt-3 border-t border-[var(--border-default)]">
                  {plan.pricingNote}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. 5-STEP PICKUP JOURNEY + SAFETY & ARCHITECTURE GUARDRAILS */}
      <section className="py-16 lg:py-22 bg-[var(--surface-card)] border-b border-[var(--border-default)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--color-heading)]">
              {t(
                "From search or prescription scan to counter pickup",
                "খোঁজা বা প্রেসক্রিপশন স্ক্যান থেকে সরাসরি সংগ্রহ"
              )}
            </h2>
            <p className="mt-2.5 text-base text-[var(--color-body)]">
              {t(
                "Real-time database synchronization keeps customer search and pharmacy shelves aligned without online payment friction or delivery markups.",
                "রিয়েল-টাইম ডেটাবেস সিঙ্ক গ্রাহকের অনুসন্ধান ও ফার্মেসির শেলফকে সর্বদা সঠিক রাখে।"
              )}
            </p>
          </div>

          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {[
              {
                n: "1",
                title: t("Search or CNN Rx scan", "খুঁজুন বা CNN স্ক্যান"),
                desc: t(
                  "Find by brand/generic or upload a prescription photo; confirm flagged candidate names yourself.",
                  "ব্র্যান্ড/জেনেরিক খুঁজুন বা প্রেসক্রিপশন ছবি থেকে সম্ভাব্য নাম নিশ্চিত করুন।"
                ),
              },
              {
                n: "2",
                title: t("Compare live or manual stock", "স্টক ও মূল্য তুলনা"),
                desc: t(
                  "Compare same-product prices across digital shelves or send a SmartRequest for manual shelf checks.",
                  "একই মাত্রা ও প্যাকের দাম তুলনা করুন বা ম্যানুয়াল শেলফ যাচাইয়ের অনুরোধ পাঠান।"
                ),
              },
              {
                n: "3",
                title: t("Submit pickup reservation", "রিজার্ভেশন অনুরোধ"),
                desc: t(
                  "Choose quantity and request a hold — no stock changes until the pharmacy accepts.",
                  "প্রয়োজনীয় পরিমাণ নির্বাচন করে অনুরোধ পাঠান — ফার্মেসি গ্রহণ না করা পর্যন্ত স্টক অপরিবর্তিত থাকে।"
                ),
              },
              {
                n: "4",
                title: t("Atomic stock hold", "অ্যাটমিক স্টক সংরক্ষণ"),
                desc: t(
                  "Acceptance atomically moves packs from Available to Reserved so two buyers never claim the same strip.",
                  "ফার্মেসি গ্রহণ করলে স্টক সংরক্ষিত হয় যাতে একই ওষুধ দুজনকে বরাদ্দ না হয়।"
                ),
              },
              {
                n: "5",
                title: t("Collect & pay directly", "সরাসরি সংগ্রহ ও পরিশোধ"),
                desc: t(
                  "Show your pickup code, pay the pharmacy counter directly, and stock finalizes as sold.",
                  "পিকআপ কোড দেখিয়ে কাউন্টারে সরাসরি মূল্য পরিশোধ করুন।"
                ),
              },
            ].map((step) => (
              <li
                key={step.n}
                className="border-t-2 border-[var(--border-default)] pt-4 space-y-2"
              >
                <span className="text-xs font-bold text-[var(--color-primary)] tabular-nums">
                  {t(`Step ${step.n}`, `ধাপ ${step.n}`)}
                </span>
                <h3 className="text-base font-bold text-[var(--color-heading)]">
                  {step.title}
                </h3>
                <p className="text-sm text-[var(--color-body)] leading-relaxed">
                  {step.desc}
                </p>
              </li>
            ))}
          </ol>

          {/* Safety, Ethics & Technical Trust Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4">
            <div className="ss-recessed rounded-[14px] p-5 space-y-2">
              <p className="text-xs font-bold text-[var(--color-primary)] inline-flex items-center gap-1.5">
                <Database className="w-4 h-4" aria-hidden="true" />
                {t("Real-Time Database & Audit", "রিয়েল-টাইম ডেটাবেস ও অডিট")}
              </p>
              <p className="text-xs sm:text-sm text-[var(--color-body)] leading-relaxed">
                {t(
                  "Live stock, reservations, blood requests, and private chat stay synchronized across connected screens with full role-based audit logging.",
                  "স্টক, রিজার্ভেশন, রক্তের অনুরোধ ও প্রাইভেট চ্যাট রিয়েল-টাইমে আপডেট হয় এবং গুরুত্বপূর্ণ কাজ অডিট লগে সংরক্ষিত থাকে।"
                )}
              </p>
            </div>
            <div className="ss-recessed rounded-[14px] p-5 space-y-2">
              <p className="text-xs font-bold text-[var(--color-primary)] inline-flex items-center gap-1.5">
                <FileScan className="w-4 h-4" aria-hidden="true" />
                {t(
                  "Human-Confirmed AI Only",
                  "মানব-যাচাইকৃত AI সহায়তা"
                )}
              </p>
              <p className="text-xs sm:text-sm text-[var(--color-body)] leading-relaxed">
                {t(
                  "Uncertain handwriting is flagged rather than guessed. ShebaSetu never prescribes, diagnoses, changes dosage, or independently recommends substitutions.",
                  "অস্পষ্ট লেখা অনুমান না করে ফ্ল্যাগ করা হয়। সেবাসেতু কখনো প্রেসক্রিপশন, রোগ নির্ণয় বা ওষুধ পরিবর্তনের পরামর্শ দেয় না।"
                )}
              </p>
            </div>
            <div className="ss-recessed rounded-[14px] p-5 space-y-2">
              <p className="text-xs font-bold text-[#C81E3A] dark:text-[#FB7185] inline-flex items-center gap-1.5">
                <Lock className="w-4 h-4" aria-hidden="true" />
                {t("Privacy & Clinical Boundaries", "গোপনীয়তা ও ক্লিনিকাল সীমা")}
              </p>
              <p className="text-xs sm:text-sm text-[var(--color-body)] leading-relaxed">
                {t(
                  "Donor phones and exact addresses stay private by default. Urgent clinical care must never be delayed waiting for app responses.",
                  "দাতার ফোন নম্বর ও সঠিক ঠিকানা গোপন থাকে। জরুরি চিকিৎসা কখনো অ্যাপের উত্তরের অপেক্ষায় বিলম্বিত করা উচিত নয়।"
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. UN SDG ALIGNMENT & 8-WEEK DHAKA PILOT ROADMAP */}
      <section className="py-16 lg:py-22 bg-[var(--paper-canvas)] border-b border-[var(--border-default)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* SDG 3.8 & SDG 17.17 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-[var(--surface-card)] rounded-[18px] border border-[var(--border-default)] p-6 sm:p-7 space-y-3">
              <p className="text-xs font-bold text-[var(--color-primary)] inline-flex items-center gap-1.5">
                <Globe2 className="w-4 h-4" aria-hidden="true" />
                {t(
                  "SDG 3 · Target 3.8 — Essential Healthcare Access",
                  "SDG 3 · লক্ষ্য ৩.৮ — অত্যাবশ্যক স্বাস্থ্যসেবা"
                )}
              </p>
              <h3 className="font-display text-xl sm:text-2xl font-semibold text-[var(--color-heading)]">
                {t(
                  "Faster medicine discovery & safer voluntary blood access",
                  "দ্রুত ওষুধ অনুসন্ধান ও নিরাপদ স্বেচ্ছায় রক্তদান"
                )}
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-[var(--color-body)]">
                <li>
                  •{" "}
                  {t(
                    "Live stock and reservations cut wasted travel; same-product price comparison helps keep medicines affordable.",
                    "লাইভ স্টক ও রিজার্ভেশন অপ্রয়োজনীয় যাতায়াত কমায় এবং একই পণ্যের মূল্য তুলনা সাশ্রয়ী করে।"
                  )}
                </li>
                <li>
                  •{" "}
                  {t(
                    "Prescription scanning assists patients with hard-to-read handwriting, backed by pharmacist verification.",
                    "প্রেসক্রিপশন স্ক্যানিং অস্পষ্ট হাতের লেখা বুঝতে সাহায্য করে এবং ফার্মাসিস্ট তা যাচাই করেন।"
                  )}
                </li>
                <li>
                  •{" "}
                  {t(
                    "Free, hospital-verified blood discovery reaches donors and blood banks in parallel with 120-day recovery protection.",
                    "বিনামূল্যে হাসপাতাল-যাচাইকৃত রক্ত সমন্বয় একসাথে দাতা ও ব্লাড ব্যাংকে পৌঁছায় এবং ১২০ দিনের সুরক্ষা নিশ্চিত করে।"
                  )}
                </li>
              </ul>
            </div>

            <div className="bg-[var(--surface-card)] rounded-[18px] border border-[var(--border-default)] p-6 sm:p-7 space-y-3">
              <p className="text-xs font-bold text-[var(--color-primary)] inline-flex items-center gap-1.5">
                <HeartHandshake className="w-4 h-4" aria-hidden="true" />
                {t(
                  "SDG 17 · Target 17.17 — Multi-Stakeholder Partnerships",
                  "SDG 17 · লক্ষ্য ১৭.১৭ — অংশীদারিত্ব"
                )}
              </p>
              <h3 className="font-display text-xl sm:text-2xl font-semibold text-[var(--color-heading)]">
                {t(
                  "Built on hospitals, pharmacies, blood banks & universities",
                  "হাসপাতাল, ফার্মেসি, ব্লাড ব্যাংক ও বিশ্ববিদ্যালয়ের সমন্বয়"
                )}
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-[var(--color-body)]">
                <li>
                  •{" "}
                  {t(
                    "Hospitals verify emergency blood requests and confirm outcomes; blood banks, pharmacies, and ambulance operators deliver care.",
                    "হাসপাতাল অনুরোধ যাচাই ও ফলাফল নিশ্চিত করে; ব্লাড ব্যাংক, ফার্মেসি ও অ্যাম্বুলেন্স প্রোভাইডার সেবা দেয়।"
                  )}
                </li>
                <li>
                  •{" "}
                  {t(
                    "Flat pharmacy subscriptions sustain Pharma, while university drives, NGOs, and CSR grants support Blood without influencing matching.",
                    "ফার্মেসি সাবস্ক্রিপশন ফার্মাকে টিকিয়ে রাখে, আর বিশ্ববিদ্যালয়, এনজিও ও CSR অনুদান ব্লাড সেবাকে সহায়তা করে।"
                  )}
                </li>
                <li>
                  •{" "}
                  {t(
                    "Impact is measured strictly by confirmed fulfilled outcomes — never by registrations or chat replies alone.",
                    "প্রভাব পরিমাপ করা হয় কেবল নিশ্চিত ও সম্পন্ন ফলাফলের মাধ্যমে — শুধু নিবন্ধন বা চ্যাট রিপ্লাই দিয়ে নয়।"
                  )}
                </li>
              </ul>
            </div>
          </div>

          {/* 8-Week Dhaka Pilot Roadmap */}
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--color-heading)] inline-flex items-center gap-2.5">
                <CalendarRange
                  className="w-6 h-6 text-[var(--color-primary)]"
                  aria-hidden="true"
                />
                {t("8-Week Dhaka Pilot Plan", "৮-সপ্তাহের ঢাকা পাইলট পরিকল্পনা")}
              </h2>
              <span className="text-xs text-[var(--color-muted)]">
                {t(
                  "Adoption target with parallel university & hospital Blood onboarding",
                  "সমান্তরাল বিশ্ববিদ্যালয় ও হাসপাতাল ব্লাড অনবোর্ডিংসহ বাস্তবায়ন লক্ষ্য"
                )}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  wk: t("Weeks 1–2", "সপ্তাহ ১–২"),
                  title: t("Verify & list", "যাচাই ও তালিকাভুক্তি"),
                  desc: t(
                    "Register and verify pharmacies; start digital stock listings alongside manual confirmation for paper-based shops.",
                    "ফার্মেসি নিবন্ধন ও যাচাই; ডিজিটাল স্টকের পাশাপাশি খাতা-নির্ভর দোকানের জন্য ম্যানুয়াল যাচাই চালু।"
                  ),
                },
                {
                  wk: t("Weeks 3–4", "সপ্তাহ ৩–৪"),
                  title: t("Photo register digitization", "ছবি থেকে খাতা ডিজিটাইজ"),
                  desc: t(
                    "Introduce photo-based stock-register extraction with confidence flags and pharmacist shelf verification.",
                    "স্টক খাতার ছবি থেকে ড্রাফট ইনভেন্টরি তৈরি ও ফার্মাসিস্টের শেলফ যাচাই চালু।"
                  ),
                },
                {
                  wk: t("Weeks 5–6", "সপ্তাহ ৫–৬"),
                  title: t("Live digital reservations", "লাইভ ডিজিটাল রিজার্ভেশন"),
                  desc: t(
                    "Activate approved digital inventories and automated atomic reservation synchronization.",
                    "অনুমোদিত ডিজিটাল ইনভেন্টরি ও স্বয়ংক্রিয় অ্যাটমিক রিজার্ভেশন সিঙ্ক চালু।"
                  ),
                },
                {
                  wk: t("Weeks 7–8", "সপ্তাহ ৭–৮"),
                  title: t("Barcode/QR counter sync", "বারকোড/QR কাউন্টার সিঙ্ক"),
                  desc: t(
                    "Expand barcode/QR offline sales recording, audit stock accuracy, and reduce manual confirmation overhead.",
                    "বারকোড/QR অফলাইন বিক্রি সম্প্রসারণ ও স্টক নির্ভুলতা পর্যবেক্ষণ।"
                  ),
                },
              ].map((phase) => (
                <div
                  key={phase.wk}
                  className="bg-[var(--surface-card)] rounded-[14px] border border-[var(--border-default)] p-5 space-y-2"
                >
                  <span className="text-xs font-bold text-[var(--color-primary)]">
                    {phase.wk}
                  </span>
                  <h3 className="text-sm sm:text-base font-bold text-[var(--color-heading)]">
                    {phase.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--color-body)] leading-relaxed">
                    {phase.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. FINAL EDITORIAL CTA */}
      <section className="py-16 lg:py-20 surface-ocean-rich text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white">
            {t(
              "Explore the connected prototype across every role",
              "সব ভূমিকায় সম্পূর্ণ সংযুক্ত প্রোটোটাইপ পরীক্ষা করুন"
            )}
          </h2>
          <p className="text-base text-white/80 max-w-2xl mx-auto">
            {t(
              "Open the main application's Navigation Wheel or switch freely between Patient, Pharmacy, Hospital, and Admin demo accounts in one shared session.",
              "মূল অ্যাপের নেভিগেশন হুইল ব্যবহার করুন অথবা রোগী, ফার্মেসি, হাসপাতাল ও অ্যাডমিন ডেমো অ্যাকাউন্টের মধ্যে এক ক্লিকে ঘুরে দেখুন।"
            )}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <LinkButton href="/app" variant="primary" size="lg">
              {t("Launch Main App", "মূল অ্যাপ চালু করুন")}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </LinkButton>
            <Link
              href="/login"
              className="inline-flex items-center justify-center h-12 px-6 text-base font-semibold rounded-[12px] bg-[#1A1A1A] text-white border border-[#333333] hover:bg-[#262626] transition-colors"
            >
              {t("Switch Demo Role", "ডেমো ভূমিকা বদলান")}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
