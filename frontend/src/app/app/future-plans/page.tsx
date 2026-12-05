"use client";

import React from "react";
import {
  Building2,
  CheckCircle2,
  Compass,
  CreditCard,
  Droplets,
  ShieldAlert,
  Sparkles,
  Truck,
} from "lucide-react";
import { LinkButton, StatusBadge } from "@/components/ui/primitives";
import { useLanguage } from "@/context/language-context";

export default function FuturePlansPage() {
  const { t } = useLanguage();

  const roadmapItems = [
    {
      id: "delivery",
      icon: Truck,
      stageEn: "Planned · Post-Pilot Phase",
      stageBn: "পরিকল্পিত · পাইলট পরবর্তী ধাপ",
      tone: "teal" as const,
      titleEn: "Medicine Delivery Services",
      titleBn: "ওষুধ হোম ডেলিভারি সেবা",
      descEn:
        "Doorstep delivery for verified pharmacy reservations once neighbourhood stock accuracy is proven during the 8-week Dhaka pickup pilot. Includes cold-chain handling guidelines and pharmacist dispensing sign-off before dispatch.",
      descBn:
        "৮-সপ্তাহের ঢাকা পাইলটে স্টক নির্ভুলতা নিশ্চিত হওয়ার পর যাচাইকৃত ফার্মেসি অর্ডারের হোম ডেলিভারি চালু করা হবে। ডিসপ্যাচের আগে ফার্মাসিস্টের যাচাই বাধ্যতামূলক থাকবে।",
      bullets: [
        t(
          "Verified neighbourhood pharmacy dispatch with pickup-to-door tracking",
          "যাচাইকৃত পাড়ার ফার্মেসি থেকে সরাসরি বাসায় পৌঁছানোর ট্র্যাকিং"
        ),
        t(
          "Prescription verification by a licensed pharmacist before handover",
          "হস্তান্তরের আগে লাইসেন্সপ্রাপ্ত ফার্মাসিস্টের প্রেসক্রিপশন যাচাই"
        ),
        t(
          "Currently excluded in v1 — all reservations are in-person counter pickup",
          "বর্তমান সংস্করণে সরাসরি ফার্মেসি কাউন্টার থেকে সংগ্রহ প্রযোজ্য"
        ),
      ],
    },
    {
      id: "payments",
      icon: CreditCard,
      stageEn: "Planned · Post-Pilot Phase",
      stageBn: "পরিকল্পিত · পাইলট পরবর্তী ধাপ",
      tone: "info" as const,
      titleEn: "In-App Payments",
      titleBn: "ইন-অ্যাপ ডিজিটাল পেমেন্ট",
      descEn:
        "Optional digital checkout inside ShebaSetu supporting local mobile financial services (MFS) and cards with transparent itemized receipts, while preserving direct counter payment for customers who prefer cash.",
      descBn:
        "স্থানীয় মোবাইল ফিন্যান্সিয়াল সার্ভিস (MFS) ও কার্ডের মাধ্যমে নিরাপদ ইন-অ্যাপ পেমেন্ট সুবিধা—পাশাপাশি কাউন্টারে নগদ পরিশোধের বিকল্পও চালু থাকবে।",
      bullets: [
        t(
          "Instant digital receipts linked to verified pharmacy reservations",
          "যাচাইকৃত রিজার্ভেশনের সাথে সংযুক্ত তাৎক্ষণিক ডিজিটাল রসিদ"
        ),
        t(
          "Automatic refund protection if a pharmacy cannot fulfill an item",
          "ওষুধ সরবরাহ সম্ভব না হলে স্বয়ংক্রিয় রিফান্ড সুরক্ষা"
        ),
        t(
          "Not active in v1 — zero online payments are processed in this prototype",
          "বর্তমান প্রোটোটাইপে কোনো অনলাইন পেমেন্ট প্রক্রিয়া করা হয় না"
        ),
      ],
    },
    {
      id: "care",
      icon: Building2,
      stageEn: "Future Institutional Expansion",
      stageBn: "ভবিষ্যৎ প্রাতিষ্ঠানিক সম্প্রসারণ",
      tone: "neutral" as const,
      titleEn: "ShebaSetu Care (ICU / CCU & Hospital Beds)",
      titleBn: "সেবাসেতু কেয়ার (ICU / CCU ও হাসপাতাল বেড)",
      descEn:
        "Structured hospital bed and critical-care resource visibility (ICU, CCU, NICU, PICU, HDU) built in partnership with authorized hospital administrations after core Pharma and Blood workflows mature.",
      descBn:
        "ফার্মা ও ব্লাড সেবা পূর্ণাঙ্গ হওয়ার পর অনুমোদিত হাসপাতালের সাথে অংশীদারিত্বে ICU, CCU, NICU ও HDU বেড তথ্য যুক্ত করা হবে।",
      bullets: [
        t(
          "Requires direct hospital operations integration & verified shift updates",
          "হাসপাতালের সরাসরি অনুমোদন ও নিয়মিত শিফট আপডেট প্রয়োজন"
        ),
        t(
          "Explicitly postponed from initial release to keep focus disciplined",
          "প্রাথমিক ধাপে মনোযোগ ধরে রাখতে এটি ভবিষ্যৎ রোডম্যাপে রাখা হয়েছে"
        ),
      ],
    },
    {
      id: "blood-sync",
      icon: Droplets,
      stageEn: "Future Facility Integration",
      stageBn: "ভবিষ্যৎ ব্লাড ব্যাংক সংযুক্তি",
      tone: "warning" as const,
      titleEn: "Automated Blood Bank Inventory Sync",
      titleBn: "স্বয়ংক্রিয় ব্লাড ব্যাংক ইনভেন্টরি সিঙ্ক",
      descEn:
        "Direct integration with authorized blood-bank management systems so component-level availability updates automatically while keeping mandatory clinical screening and cross-matching under hospital control.",
      descBn:
        "অনুমোদিত ব্লাড ব্যাংকের সফটওয়্যারের সাথে সরাসরি সংযুক্তি, যাতে ক্লিনিকাল স্ক্রিনিং ও ক্রস-ম্যাচিং বজায় রেখেই মজুত আপডেট থাকে।",
      bullets: [
        t(
          "Zero fees for blood seekers, donors, and participating blood banks",
          "রক্তগ্রহীতা, দাতা এবং ব্লাড ব্যাংকের জন্য সম্পূর্ণ বিনামূল্যে"
        ),
        t(
          "Clinical compatibility and release always stay with authorized facilities",
          "রক্তের সামঞ্জস্যতা ও ছাড়পত্র সর্বদা অনুমোদিত কেন্দ্রের অধীনে থাকবে"
        ),
      ],
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="ss-glass-card rounded-[18px] p-5 sm:p-7 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-primary)]">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              {t(
                "Roadmap · Planned Post-Pilot Capabilities",
                "রোডম্যাপ · ভবিষ্যৎ পরিকল্পিত সেবা"
              )}
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--color-heading)]">
              {t("ShebaSetu Future Plans", "সেবাসেতু ভবিষ্যৎ পরিকল্পনা")}
            </h1>
            <p className="text-sm text-[var(--color-body)] max-w-3xl leading-relaxed">
              {t(
                "Our initial release stays disciplined on in-person pharmacy pickup (zero buyer fee), Upload Prescription with human confirmation, and our free 120-day protected Blood network. Below are the planned capabilities coming in future phases.",
                "আমাদের প্রাথমিক সংস্করণটি সরাসরি ফার্মেসি সংগ্রহ, প্রেসক্রিপশন আপলোড এবং বিনামূল্যে ১২০-দিন সুরক্ষিত ব্লাড নেটওয়ার্কে কেন্দ্রীভূত। নিচে পরবর্তী ধাপগুলোর পরিকল্পিত সেবাগুলো দেওয়া হলো।"
              )}
            </p>
          </div>

          <LinkButton href="/app" variant="secondary" size="sm">
            <Compass className="w-4 h-4" aria-hidden="true" />
            {t("Back to App Home", "অ্যাপ হোমে ফিরুন")}
          </LinkButton>
        </div>
      </section>

      {/* Planned Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {roadmapItems.map((item) => {
          const Icon = item.icon;
          return (
            <article
              key={item.id}
              className="bg-[var(--surface-card)] rounded-[18px] border border-[var(--border-default)] p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="w-10 h-10 rounded-[12px] bg-[var(--surface-tinted)] border border-[var(--color-primary)]/25 text-[var(--color-primary)] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <StatusBadge tone={item.tone}>
                    {t(item.stageEn, item.stageBn)}
                  </StatusBadge>
                </div>

                <h2 className="text-lg font-bold text-[var(--color-heading)]">
                  {t(item.titleEn, item.titleBn)}
                </h2>
                <p className="text-sm text-[var(--color-body)] leading-relaxed">
                  {t(item.descEn, item.descBn)}
                </p>

                <ul className="space-y-2 pt-2 border-t border-[var(--border-default)] text-xs text-[var(--color-body)]">
                  {item.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <CheckCircle2
                        className="w-3.5 h-3.5 text-[var(--color-primary)] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          );
        })}
      </div>

      {/* Honest Scope Notice */}
      <p className="text-xs text-[var(--color-muted)] flex items-start gap-2">
        <ShieldAlert
          className="w-4 h-4 shrink-0 mt-0.5 text-[var(--color-primary)]"
          aria-hidden="true"
        />
        <span>
          {t(
            "Prototype scope transparency: Delivery services, in-app payments, ICU/CCU bed tracking, and automated blood-bank sync are planned future milestones and are not active transactions in this prototype.",
            "প্রোটোটাইপ স্বচ্ছতা: ডেলিভারি সেবা, ইন-অ্যাপ পেমেন্ট, ICU/CCU ট্র্যাকিং এবং স্বয়ংক্রিয় ব্লাড ব্যাংক সিঙ্ক ভবিষ্যৎ পরিকল্পনা হিসেবে প্রদর্শিত — এই প্রোটোটাইপে কোনো বাস্তব লেনদেন হয় না।"
          )}
        </span>
      </p>
    </div>
  );
}
