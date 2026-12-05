"use client";

import React from "react";
import Link from "next/link";
import {
  Ambulance,
  ArrowRight,
  Building2,
  Check,
  FileScan,
  HeartHandshake,
  ShieldCheck,
  Store,
} from "lucide-react";
import { ConcentricServiceHub } from "@/components/hub/concentric-service-hub";
import { LinkButton } from "@/components/ui/primitives";
import { useLanguage } from "@/context/language-context";

export default function LandingPage() {
  const { t } = useLanguage();

  return (
    <div>
      {/* 1. EDITORIAL HERO + CONCENTRIC SERVICE HUB */}
      <section className="surface-hero-mesh border-b border-[var(--border-default)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 space-y-10">
          <div className="max-w-3xl mx-auto text-center space-y-5">
            <p className="text-sm font-semibold text-[var(--color-primary)]">
              <span translate="no">সেবাসেতু</span> ·{" "}
              {t(
                "One Bridge. Connected Healthcare.",
                "এক সেতুতে, সব স্বাস্থ্যসেবা।"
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
                "Click any service arc below to explore ShebaSetu Pharma (medicine search, prescription handwriting scan, and pickup reservations) or ShebaSetu Blood (free dual-source donor matching, 4-month donor health protection, and Private Connect chat).",
                "নিচের যেকোনো সার্ভিস আর্কে ক্লিক করে সেবাসেতু ফার্মা (ওষুধ অনুসন্ধান, প্রেসক্রিপশন স্ক্যান ও রিজার্ভেশন) অথবা সেবাসেতু ব্লাড (বিনামূল্যে রক্তদাতা ম্যাচিং, ৪-মাসের স্বাস্থ্য সুরক্ষা ও প্রাইভেট চ্যাট) ঘুরে দেখুন।"
              )}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <LinkButton href="/login" variant="primary" size="lg">
                {t("Launch Interactive App", "ইন্টারেক্টিভ অ্যাপ খুলুন")}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </LinkButton>
              <LinkButton href="/signup" variant="secondary" size="lg">
                {t("Create Account", "অ্যাকাউন্ট তৈরি করুন")}
              </LinkButton>
            </div>
          </div>

          {/* Interactive Concentric Dual-Domain Service Hub */}
          <div className="max-w-5xl mx-auto">
            <ConcentricServiceHub />
          </div>

          <dl className="max-w-4xl mx-auto pt-4 border-t border-[var(--paper-border)] grid grid-cols-1 sm:grid-cols-3 gap-5 text-xs text-center sm:text-left">
            <div>
              <dt className="font-bold text-[var(--color-heading)] text-sm">
                {t("Zero buyer fees", "গ্রাহকের জন্য শূন্য ফি")}
              </dt>
              <dd className="mt-1 text-[var(--color-muted)] leading-snug">
                {t(
                  "Reserve online, collect in person, and pay the pharmacy directly.",
                  "অনলাইনে রিজার্ভ করুন, সরাসরি ফার্মেসিতে এসে মূল্য পরিশোধ করে নিন।"
                )}
              </dd>
            </div>
            <div>
              <dt className="font-bold text-[var(--color-heading)] text-sm">
                {t("Digital & paper-ready", "ডিজিটাল ও খাতা-উপযোগী")}
              </dt>
              <dd className="mt-1 text-[var(--color-muted)] leading-snug">
                {t(
                  "Supports live digital shelves plus honest manual checks during onboarding.",
                  "ডিজিটাল স্টক এবং অনবোর্ডিং চলাকালীন ম্যানুয়াল শেলফ যাচাই উভয়ই সমর্থিত।"
                )}
              </dd>
            </div>
            <div>
              <dt className="font-bold text-[var(--color-heading)] text-sm">
                {t("Free blood network", "বিনামূল্যে ব্লাড নেটওয়ার্ক")}
              </dt>
              <dd className="mt-1 text-[var(--color-muted)] leading-snug">
                {t(
                  "Hospital-verified requests, 120-day donor health guard, and private chat.",
                  "হাসপাতাল যাচাইকৃত রিকোয়েস্ট, ১২০ দিনের সুরক্ষা ও প্রাইভেট চ্যাট।"
                )}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* 2. EDITORIAL REALITY VS. APPROACH */}
      <section className="bg-[var(--surface-warm)] border-b border-[var(--paper-border)] py-16 lg:py-22">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--color-heading)] leading-tight">
              {t(
                "Built around how neighbourhood healthcare actually works",
                "বাংলাদেশের পাড়ার স্বাস্থ্যসেবার বাস্তবতা অনুযায়ী তৈরি"
              )}
            </h2>
            <p className="mt-3 text-base text-[var(--color-body)] leading-relaxed">
              {t(
                "Independent pharmacies still run on paper stock registers and walk-in counters, while emergency blood appeals scatter across unverified posts. ShebaSetu bridges both with practical workflows.",
                "স্বাধীন ফার্মেসিগুলো এখনো হাতে লেখা খাতায় স্টক রাখে এবং জরুরি রক্তের আবেদনগুলো যাচাইবিহীন পোস্টে ছড়িয়ে থাকে। সেবাসেতু উভয় ক্ষেত্রেই বাস্তবসম্মত সমাধান দেয়।"
              )}
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
            {/* Left: The Everyday Problem */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-[var(--color-muted)] pb-3 border-b border-[var(--paper-border)]">
                {t("What breaks today", "বর্তমান বাস্তব সমস্যা")}
              </h3>
              <ul className="divide-y divide-[var(--paper-border)]">
                {[
                  {
                    title: t(
                      "Wasted trips between pharmacies",
                      "ফার্মেসি ঘুরে ঘুরে সময় নষ্ট"
                    ),
                    body: t(
                      "Families call or walk shop to shop without knowing which nearby counter actually holds the exact strength and pack.",
                      "কোন ফার্মেসিতে সঠিক মাত্রার ওষুধ আছে তা না জানার কারণে পরিবারগুলোকে বারবার ঘুরতে হয়।"
                    ),
                  },
                  {
                    title: t(
                      "Hard-to-read handwritten prescriptions",
                      "অস্পষ্ট হাতের লেখা প্রেসক্রিপশন"
                    ),
                    body: t(
                      "Patients struggle to type unfamiliar brand or generic names from handwritten doctor slips before checking nearby stock.",
                      "হাতের লেখা প্রেসক্রিপশন থেকে সঠিক ওষুধের নাম টাইপ করে খোঁজা সাধারণ রোগীদের জন্য কঠিন।"
                    ),
                  },
                  {
                    title: t(
                      "Walk-in sales make online lists stale",
                      "কাউন্টার বিক্রির কারণে স্টক অসামঞ্জস্য"
                    ),
                    body: t(
                      "Without a 3-second way to log offline counter sales, digital listings quickly show medicines that already sold out.",
                      "দ্রুত অফলাইন বিক্রি রেকর্ড করার ব্যবস্থা না থাকলে অনলাইন স্টক তালিকা দ্রুত ভুল হয়ে যায়।"
                    ),
                  },
                  {
                    title: t(
                      "Chaotic public blood appeals",
                      "অগোছালো ও ঝুঁকিপূর্ণ রক্তের পোস্ট"
                    ),
                    body: t(
                      "Unverified social posts expose donor phone numbers and keep contacting donors who recently donated and need recovery time.",
                      "অযাচাইকৃত পোস্টে রক্তদাতার নম্বর প্রকাশ হয়ে যায় এবং সম্প্রতি রক্তদান করা দাতাদেরও বারবার বিরক্ত করা হয়।"
                    ),
                  },
                ].map((item) => (
                  <li key={item.title} className="py-4 first:pt-1">
                    <p className="text-base font-bold text-[var(--color-heading)]">
                      {item.title}
                    </p>
                    <p className="mt-1 text-sm text-[var(--color-body)] leading-relaxed">
                      {item.body}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right: How ShebaSetu Solves It */}
            <div className="bg-[var(--surface-card)] rounded-[18px] border border-[var(--border-default)] p-6 sm:p-8 shadow-[var(--shadow-sm)] space-y-4">
              <h3 className="text-sm font-bold text-[var(--color-primary)] pb-3 border-b border-[var(--border-default)]">
                {t("How ShebaSetu bridges the gap", "সেবাসেতু কীভাবে সমাধান করে")}
              </h3>
              <ul className="divide-y divide-[var(--border-default)]">
                {[
                  {
                    title: t(
                      "Prescription photo assist + digital & manual stock",
                      "প্রেসক্রিপশন স্ক্যান + ডিজিটাল ও ম্যানুয়াল স্টক"
                    ),
                    body: t(
                      "Scan a prescription photo to confirm candidate medicines, then compare verified digital shelves alongside manual shelf checks.",
                      "প্রেসক্রিপশনের ছবি থেকে সম্ভাব্য ওষুধ নিশ্চিত করে নিকটস্থ ডিজিটাল ও ম্যানুয়াল শেলফ স্টক তুলনা করুন।"
                    ),
                  },
                  {
                    title: t(
                      "Photo-based register digitisation with human review",
                      "ছবি থেকে খাতা ডিজিটাইজেশন ও মানব যাচাই"
                    ),
                    body: t(
                      "Owners photograph paper ledgers to generate draft records, resolve flagged unclear lines, and verify shelves before going live.",
                      "হাতে লেখা খাতার ছবি থেকে ড্রাফট স্টক তৈরি হয় এবং অস্পষ্ট লাইনগুলো ফার্মাসিস্ট যাচাই করে সক্রিয় করেন।"
                    ),
                  },
                  {
                    title: t(
                      "Automatic reservation & counter synchronization",
                      "স্বয়ংক্রিয় রিজার্ভেশন ও কাউন্টার স্টক সিঙ্ক"
                    ),
                    body: t(
                      "Accepted pickups move units to Reserved; barcode or QR-assisted counter sales deduct stock in seconds so records stay truthful.",
                      "রিজার্ভেশন গৃহীত হলে স্টক সংরক্ষিত হয় এবং বারকোড বা QR কাউন্টার বিক্রিতে সাথে সাথে স্টক আপডেট হয়।"
                    ),
                  },
                  {
                    title: t(
                      "Hospital verification, 120-day safety & Private Connect",
                      "হাসপাতাল যাচাই, ১২০ দিন সুরক্ষা ও প্রাইভেট চ্যাট"
                    ),
                    body: t(
                      "Searches consenting donors and blood banks separately, protects donors with a 4-month recovery window, and hides phones until mutual consent.",
                      "রক্তদাতা ও ব্লাড ব্যাংক আলাদাভাবে দেখায়, ৪-মাসের স্বাস্থ্য বিরতি নিশ্চিত করে এবং উভয় সম্মতি ছাড়া নম্বর গোপন রাখে।"
                    ),
                  },
                ].map((item) => (
                  <li
                    key={item.title}
                    className="py-4 first:pt-1 flex items-start gap-3"
                  >
                    <span className="mt-1 w-5 h-5 rounded-full bg-[var(--surface-tinted)] text-[var(--color-primary)] flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-base font-bold text-[var(--color-heading)]">
                        {item.title}
                      </p>
                      <p className="mt-1 text-sm text-[var(--color-body)] leading-relaxed">
                        {item.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 3. ASYMMETRIC ECOSYSTEM SHOWCASE */}
      <section className="py-16 lg:py-22 bg-[var(--paper-canvas)] border-b border-[var(--border-default)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--color-heading)] leading-tight">
                {t(
                  "One platform, disciplined release stages",
                  "একটি প্ল্যাটফর্ম, সুশৃঙ্খল বাস্তবায়ন ধাপ"
                )}
              </h2>
              <p className="mt-2.5 text-base text-[var(--color-body)]">
                {t(
                  "Pharma builds the commercial SaaS foundation, Blood serves the community free of charge, Rescue comes next, and ICU/CCU hospital bed tracking remains postponed.",
                  "ফার্মা বাণিজ্যিক ভিত্তি তৈরি করে, ব্লাড সম্পূর্ণ বিনামূল্যে কমিউনিটি সেবা দেয়, রেসকিউ পরবর্তী ধাপ এবং ICU/CCU ভবিষ্যতের জন্য সংরক্ষিত।"
                )}
              </p>
            </div>
            <LinkButton href="/solutions" variant="secondary" size="sm">
              {t("Full platform architecture", "সম্পূর্ণ আর্কিটেকচার")}
            </LinkButton>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* ShebaSetu Pharma — Featured Deep Panel */}
            <div className="lg:col-span-7 surface-ocean-rich text-white rounded-[20px] p-7 sm:p-9 flex flex-col justify-between gap-8 shadow-[var(--shadow-md)]">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#6EE7B7]">
                  <Store className="w-4 h-4" aria-hidden="true" />
                  {t(
                    "Flagship Commercial Module · Full Interactive Demo",
                    "মূল বাণিজ্যিক মডিউল · সম্পূর্ণ ইন্টারেক্টিভ ডেমো"
                  )}
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white">
                  {t("ShebaSetu Pharma", "সেবাসেতু ফার্মা")}
                </h3>
                <p className="text-sm sm:text-base text-white/80 leading-relaxed max-w-xl">
                  {t(
                    "Medicine discovery, prescription image candidate detection, verified in-person pickup reservations, register digitisation, barcode/QR counter sales, and sales-based pharmacy subscriptions capped at BDT 1,000/month.",
                    "ওষুধ অনুসন্ধান, প্রেসক্রিপশন ছবি থেকে ওষুধ শনাক্তকরণ, কাউন্টার সংগ্রহের রিজার্ভেশন, খাতা ডিজিটাইজেশন, বারকোড/QR বিক্রি এবং সর্বোচ্চ ১,০০০ টাকা মাসিক সাবস্ক্রিপশন।"
                  )}
                </p>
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
                  {t("Try Rx Scan", "প্রেসক্রিপশন স্ক্যান")}
                </Link>
                <Link
                  href="/pharmacy"
                  className="inline-flex items-center justify-center gap-2 h-10 px-4 text-sm font-semibold rounded-[11px] bg-white/12 hover:bg-white/20 text-white border border-white/20 transition-colors"
                >
                  {t("Pharmacy Portal", "ফার্মেসি পোর্টাল")}
                </Link>
              </div>
            </div>

            {/* ShebaSetu Blood — Crimson Editorial Panel */}
            <div className="lg:col-span-5 surface-blood-panel rounded-[20px] p-7 sm:p-9 flex flex-col justify-between gap-8">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#C81E3A]">
                  <HeartHandshake className="w-4 h-4" aria-hidden="true" />
                  {t(
                    "Free Community Service · Interactive Preview",
                    "বিনামূল্যে কমিউনিটি সেবা · ইন্টারেক্টিভ প্রিভিউ"
                  )}
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--color-heading)]">
                  {t("ShebaSetu Blood", "সেবাসেতু ব্লাড")}
                </h3>
                <p className="text-sm sm:text-base text-[var(--color-body)] leading-relaxed">
                  {t(
                    "100% free donor and blood-bank coordination with hospital verification, opt-in voluntary donor registration, 4-month (120-day) recovery tracker, and Private Connect mutual-consent phone reveal.",
                    "সম্পূর্ণ বিনামূল্যে স্বেচ্ছাসেবী রক্তদাতা ও ব্লাড ব্যাংক সমন্বয়, হাসপাতাল যাচাই, ১২০ দিনের স্বাস্থ্য বিরতি ট্র্যাকার এবং প্রাইভেট কানেক্ট চ্যাট।"
                  )}
                </p>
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
                  <ShieldCheck className="w-3.5 h-3.5 text-[#FB7185]" aria-hidden="true" />
                  {t("4-Mo Safety", "৪-মাস সুরক্ষা")}
                </Link>
              </div>
            </div>
          </div>

          {/* Honest Planned & Postponed Strip */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-[14px] bg-[var(--surface-card)] border border-[var(--border-default)] p-5 flex items-start justify-between gap-4">
              <div className="space-y-1.5">
                <p className="text-xs font-bold text-[#B45309] inline-flex items-center gap-1.5">
                  <Ambulance className="w-4 h-4" aria-hidden="true" />
                  {t("Planned next module", "পরবর্তী পরিকল্পিত মডিউল")}
                </p>
                <h3 className="text-base font-bold text-[var(--color-heading)]">
                  {t("ShebaSetu Rescue", "সেবাসেতু রেসকিউ")}
                </h3>
                <p className="text-sm text-[var(--color-body)]">
                  {t(
                    "Ambulance capability discovery and provider dispatch coordination. Monetization remains intentionally open.",
                    "অ্যাম্বুলেন্স সক্ষমতা যাচাই ও প্রোভাইডার ডিসপ্যাচ সমন্বয়। বিজনেস মডেল এখনো উন্মুক্ত।"
                  )}
                </p>
              </div>
              <Link
                href="/app/rescue"
                className="text-xs font-bold text-[var(--color-primary)] hover:underline whitespace-nowrap shrink-0 mt-1"
              >
                {t("View flow →", "প্রবাহ দেখুন →")}
              </Link>
            </div>

            <div className="rounded-[14px] bg-[var(--surface-elevated)] border border-[var(--border-default)] p-5 space-y-1.5">
              <p className="text-xs font-bold text-[var(--color-muted)] inline-flex items-center gap-1.5">
                <Building2 className="w-4 h-4" aria-hidden="true" />
                {t(
                  "Future expansion only · Postponed",
                  "ভবিষ্যৎ সম্প্রসারণ · স্থগিত"
                )}
              </p>
              <h3 className="text-base font-bold text-[var(--color-heading)]">
                {t("ShebaSetu Care (ICU / CCU)", "সেবাসেতু কেয়ার (ICU / CCU)")}
              </h3>
              <p className="text-sm text-[var(--color-body)]">
                {t(
                  "Hospital bed tracking is explicitly postponed to future roadmap phases so initial launch stays focused on Pharma and Blood.",
                  "প্রাথমিক ধাপে ফার্মা ও ব্লাডে পূর্ণ মনোযোগ দিতে হাসপাতাল বেড ট্র্যাকিং ভবিষ্যৎ রোডম্যাপে রাখা হয়েছে।"
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. 5-STEP PICKUP JOURNEY */}
      <section className="py-16 lg:py-22 bg-[var(--surface-card)] border-b border-[var(--border-default)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--color-heading)]">
              {t(
                "From search to pickup in five clear steps",
                "খোঁজা থেকে সংগ্রহ—পাঁচটি সহজ ধাপে"
              )}
            </h2>
            <p className="mt-2.5 text-base text-[var(--color-body)]">
              {t(
                "No online payment friction or delivery markups in the initial release — just verified availability before you step out.",
                "প্রাথমিক সংস্করণে কোনো অনলাইন পেমেন্ট বা ডেলিভারি চার্জ নেই—শুধু বের হওয়ার আগে নিশ্চিত স্টক যাচাই।"
              )}
            </p>
          </div>

          <ol className="mt-12 grid grid-cols-1 md:grid-cols-5 gap-8">
            {[
              {
                n: "1",
                title: t("Search or scan Rx", "ওষুধ খুঁজুন বা স্ক্যান"),
                desc: t(
                  "Find by brand, generic name, or prescription handwriting assist.",
                  "ব্র্যান্ড, জেনেরিক নাম বা প্রেসক্রিপশন ছবির সাহায্যে খুঁজুন।"
                ),
              },
              {
                n: "2",
                title: t("Verify stock", "স্টক যাচাই"),
                desc: t(
                  "See digital counts immediately or ask a pharmacy to check.",
                  "ডিজিটাল স্টক দেখুন অথবা ফার্মেসিকে শেলফ যাচাই করতে বলুন।"
                ),
              },
              {
                n: "3",
                title: t("Choose quantity", "পরিমাণ নির্বাচন"),
                desc: t(
                  "Pick the exact packs you need and submit a pickup request.",
                  "প্রয়োজনীয় প্যাকের সংখ্যা নির্বাচন করে রিজার্ভ রিকোয়েস্ট পাঠান।"
                ),
              },
              {
                n: "4",
                title: t("Pharmacy holds it", "ফার্মেসি সংরক্ষণ"),
                desc: t(
                  "Acceptance moves your packs from Available to Reserved.",
                  "ফার্মেসি গ্রহণ করলেই আপনার ওষুধ সংরক্ষিত হয়ে যাবে।"
                ),
              },
              {
                n: "5",
                title: t("Collect & pay", "সংগ্রহ ও পরিশোধ"),
                desc: t(
                  "Show your pickup code, pay the counter directly, done.",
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
        </div>
      </section>

      {/* 5. FINAL EDITORIAL CTA */}
      <section className="py-16 lg:py-20 surface-ocean-rich text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white">
            {t(
              "Walk through the live connected prototype",
              "সম্পূর্ণ সংযুক্ত ডেমো প্রোটোটাইপ পরীক্ষা করুন"
            )}
          </h2>
          <p className="text-base text-white/80 max-w-2xl mx-auto">
            {t(
              "No sign-up needed. Switch freely between Patient, Pharmacy, Hospital, and Admin roles in one shared browser session, and reset at any time.",
              "কোনো ব্যক্তিগত তথ্য ছাড়াই রোগী, ফার্মেসি, হাসপাতাল ও অ্যাডমিন অ্যাকাউন্টের মধ্যে এক ক্লিকে ঘুরে দেখুন।"
            )}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <LinkButton href="/login" variant="primary" size="lg">
              {t("Sign In with Demo Accounts", "ডেমো অ্যাকাউন্টে লগইন")}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </LinkButton>
            <Link
              href="/signup"
              className="inline-flex items-center justify-center h-12 px-6 text-base font-semibold rounded-[12px] bg-[#1A1A1A] text-white border border-[#333333] hover:bg-[#262626] transition-colors"
            >
              {t("Create Account", "অ্যাকাউন্ট তৈরি করুন")}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
