"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Compass,
  Droplets,
  FileScan,
  HeartHandshake,
  MapPin,
  MessageSquareLock,
  PackageCheck,
  Pill,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
  UserRound,
} from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { useLanguage } from "@/context/language-context";
import { cn } from "@/lib/utils";

type HubDomain = "pharma" | "blood";

type HubSegmentSpec = {
  id: string;
  domain: HubDomain;
  ring: "inner" | "middle" | "outer";
  titleEn: string;
  titleBn: string;
  subEn: string;
  subBn: string;
  descEn: string;
  descBn: string;
  href: string;
  requiredRole: "patient" | "pharmacy";
  demoAccountId: string;
  startDeg: number;
  endDeg: number;
  fill: string;
};

const PHARMA_SEGMENTS: HubSegmentSpec[] = [
  {
    id: "pharma-core",
    domain: "pharma",
    ring: "inner",
    titleEn: "Pharmacy",
    titleBn: "ফার্মেসি",
    subEn: "ShebaSetu",
    subBn: "সেবাসেতু",
    descEn:
      "Search nearby pharmacies, check digital or manual shelf stock, and reserve for pickup.",
    descBn:
      "নিকটস্থ ফার্মেসিতে ওষুধের স্টক দেখুন এবং সরাসরি সংগ্রহের জন্য রিজার্ভ করুন।",
    href: "/app/medicines",
    requiredRole: "patient",
    demoAccountId: "usr-patient-1",
    startDeg: 90,
    endDeg: 270,
    fill: "#073B38",
  },
  {
    id: "pharma-247-search",
    domain: "pharma",
    ring: "middle",
    titleEn: "Medicine Search",
    titleBn: "ওষুধ খুঁজুন",
    subEn: "Brand & Generic",
    subBn: "ব্র্যান্ড ও জেনেরিক",
    descEn:
      "Filter exact strength and pack size by brand or generic name across Dhaka.",
    descBn: "ব্র্যান্ড বা জেনেরিক নাম দিয়ে সঠিক মাত্রা ও প্যাক খুঁজুন।",
    href: "/app/medicines",
    requiredRole: "patient",
    demoAccountId: "usr-patient-1",
    startDeg: 92,
    endDeg: 178.5,
    fill: "#087F78",
  },
  {
    id: "pharma-live-stock",
    domain: "pharma",
    ring: "middle",
    titleEn: "Shelf Stock",
    titleBn: "স্টক যাচাই",
    subEn: "Digital & Manual",
    subBn: "ডিজিটাল ও ম্যানুয়াল",
    descEn:
      "Compare verified digital stock alongside honest manual shelf confirmations.",
    descBn: "ডিজিটাল স্টক এবং ম্যানুয়াল শেলফ যাচাই একসাথে দেখুন।",
    href: "/app/medicines?source=all",
    requiredRole: "patient",
    demoAccountId: "usr-patient-1",
    startDeg: 181.5,
    endDeg: 268,
    fill: "#066761",
  },
  {
    id: "pharma-ai-rx",
    domain: "pharma",
    ring: "outer",
    titleEn: "Upload Rx",
    titleBn: "প্রেসক্রিপশন",
    subEn: "Prescription",
    subBn: "ছবি আপলোড",
    descEn:
      "Upload a prescription photo to identify candidate medicines and flag unclear lines.",
    descBn:
      "প্রেসক্রিপশনের ছবি আপলোড করে ওষুধের নাম শনাক্ত ও অস্পষ্ট লেখা চিহ্নিত করুন।",
    href: "/app/rx-scan",
    requiredRole: "patient",
    demoAccountId: "usr-patient-1",
    startDeg: 92,
    endDeg: 134,
    fill: "#05524D",
  },
  {
    id: "pharma-reserve",
    domain: "pharma",
    ring: "outer",
    titleEn: "Pickups",
    titleBn: "রিজার্ভেশন",
    subEn: "5-Step Tracking",
    subBn: "কাউন্টার সংগ্রহ",
    descEn:
      "Track 5-step reservation readiness and pay directly at the pharmacy counter.",
    descBn:
      "৫-ধাপে রিজার্ভেশন ট্র্যাক করুন এবং ফার্মেসি কাউন্টারে পরিশোধ করুন।",
    href: "/app/reservations",
    requiredRole: "patient",
    demoAccountId: "usr-patient-1",
    startDeg: 136,
    endDeg: 178.5,
    fill: "#0F8A82",
  },
  {
    id: "pharma-nearby",
    domain: "pharma",
    ring: "outer",
    titleEn: "Nearby Map",
    titleBn: "নিকটস্থ দাম",
    subEn: "Price & Distance",
    subBn: "দূরত্ব ও মূল্য",
    descEn:
      "Sort pharmacies by nearest distance or lowest illustrative pack price.",
    descBn: "সবচেয়ে কাছের দূরত্ব বা কম মূল্যে ফার্মেসি তুলনা করুন।",
    href: "/app/medicines?sort=distance",
    requiredRole: "patient",
    demoAccountId: "usr-patient-1",
    startDeg: 181.5,
    endDeg: 224,
    fill: "#05524D",
  },
  {
    id: "pharma-store-portal",
    domain: "pharma",
    ring: "outer",
    titleEn: "Store Portal",
    titleBn: "স্টোর পোর্টাল",
    subEn: "Inventory & QR",
    subBn: "ইনভেন্টরি ও QR",
    descEn:
      "Open Partner Pharmacy Portal for barcode/QR counter sales, register AI, and stock sync.",
    descBn:
      "পার্টনার ফার্মেসি পোর্টালে ইনভেন্টরি, রেজিস্টার ও কাউন্টার সেল পরিচালনা করুন।",
    href: "/pharmacy",
    requiredRole: "pharmacy",
    demoAccountId: "usr-pharma-1",
    startDeg: 226,
    endDeg: 268,
    fill: "#0F8A82",
  },
];

const BLOOD_SEGMENTS: HubSegmentSpec[] = [
  {
    id: "blood-core",
    domain: "blood",
    ring: "inner",
    titleEn: "Blood Bank",
    titleBn: "ব্লাড নেটওয়ার্ক",
    subEn: "Free Service",
    subBn: "বিনামূল্যে সেবা",
    descEn:
      "100% free voluntary blood donor and blood bank discovery with privacy protection.",
    descBn: "সম্পূর্ণ বিনামূল্যে স্বেচ্ছাসেবী রক্তদাতা ও ব্লাড ব্যাংক সমন্বয় সেবা।",
    href: "/app/blood?tab=discovery",
    requiredRole: "patient",
    demoAccountId: "usr-patient-1",
    startDeg: -90,
    endDeg: 90,
    fill: "#430E18",
  },
  {
    id: "blood-dual-group",
    domain: "blood",
    ring: "middle",
    titleEn: "Blood Group",
    titleBn: "ব্লাড গ্রুপ",
    subEn: "Dual Discovery",
    subBn: "যুগপৎ অনুসন্ধান",
    descEn:
      "Search consenting voluntary donors and participating blood banks in parallel.",
    descBn: "রক্তদাতা ও ব্লাড ব্যাংক—উভয় উৎসে একসাথে অনুসন্ধান করুন।",
    href: "/app/blood?tab=discovery",
    requiredRole: "patient",
    demoAccountId: "usr-patient-1",
    startDeg: -88,
    endDeg: -1.5,
    fill: "#B01B34",
  },
  {
    id: "blood-donor-match",
    domain: "blood",
    ring: "middle",
    titleEn: "Donor Match",
    titleBn: "ডোনার ম্যাচ",
    subEn: "Area & History",
    subBn: "এলাকা ও ইতিহাস",
    descEn:
      "Match nearby donors with approximate area privacy and verified donation records.",
    descBn: "আনুমানিক এলাকা ও যাচাইকৃত রক্তদান ইতিহাসের ভিত্তিতে ম্যাচিং।",
    href: "/app/blood?tab=discovery",
    requiredRole: "patient",
    demoAccountId: "usr-patient-1",
    startDeg: 1.5,
    endDeg: 88,
    fill: "#96162B",
  },
  {
    id: "blood-urgent-req",
    domain: "blood",
    ring: "outer",
    titleEn: "Urgent Req",
    titleBn: "জরুরি রিকোয়েস্ট",
    subEn: "Hospital Check",
    subBn: "হাসপাতাল যাচাই",
    descEn:
      "Broadcast structured blood requests with hospital verification badges.",
    descBn: "হাসপাতাল যাচাইসহ জরুরি রক্তের রিকোয়েস্ট পাঠান।",
    href: "/app/blood?tab=discovery",
    requiredRole: "patient",
    demoAccountId: "usr-patient-1",
    startDeg: -88,
    endDeg: -46,
    fill: "#7D1324",
  },
  {
    id: "blood-4mo-safe",
    domain: "blood",
    ring: "outer",
    titleEn: "4-Mo Safe",
    titleBn: "৪-মাস সুরক্ষা",
    subEn: "120d Tracker",
    subBn: "১২০ দিন ট্র্যাকার",
    descEn:
      "Protects donor health by enforcing a 4-month (120-day) recovery window between donations.",
    descBn:
      "রক্তদাতার স্বাস্থ্য সুরক্ষায় ১২০ দিনের বিরতি স্বয়ংক্রিয়ভাবে নিশ্চিত করে।",
    href: "/app/blood?tab=safety",
    requiredRole: "patient",
    demoAccountId: "usr-patient-1",
    startDeg: -44,
    endDeg: -1.5,
    fill: "#C81E3A",
  },
  {
    id: "blood-private-chat",
    domain: "blood",
    ring: "outer",
    titleEn: "Private Chat",
    titleBn: "প্রাইভেট চ্যাট",
    subEn: "Consent Reveal",
    subBn: "সম্মতিতে নম্বর",
    descEn:
      "Coordinate privately with phone numbers hidden until mutual explicit consent.",
    descBn: "উভয় পক্ষের সম্মতি ছাড়া ফোন নম্বর গোপন রেখে নিরাপদ চ্যাট।",
    href: "/app/blood?tab=connect",
    requiredRole: "patient",
    demoAccountId: "usr-patient-1",
    startDeg: 1.5,
    endDeg: 44,
    fill: "#7D1324",
  },
  {
    id: "blood-req-track",
    domain: "blood",
    ring: "outer",
    titleEn: "Req Track",
    titleBn: "মাইলস্টোন",
    subEn: "5 Milestones",
    subBn: "৫ ধাপ অগ্রগতি",
    descEn:
      "Follow every emergency blood request from submission to hospital-confirmed fulfillment.",
    descBn: "আবেদন থেকে হাসপাতাল নিশ্চিতকরণ পর্যন্ত ৫টি ধাপ অনুসরণ করুন।",
    href: "/app/blood?tab=connect",
    requiredRole: "patient",
    demoAccountId: "usr-patient-1",
    startDeg: 46,
    endDeg: 88,
    fill: "#C81E3A",
  },
];

/* Polar geometry helpers (0 deg = positive X right, 90 deg = positive Y down) */
function polar(cx: number, cy: number, r: number, deg: number) {
  const rad = (deg * Math.PI) / 180;
  return {
    x: Number((cx + r * Math.cos(rad)).toFixed(2)),
    y: Number((cy + r * Math.sin(rad)).toFixed(2)),
  };
}

function describeSemidisk(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number
) {
  const start = polar(cx, cy, r, startDeg);
  const end = polar(cx, cy, r, endDeg);
  const largeArc = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y} Z`;
}

function describeAnnularWedge(
  cx: number,
  cy: number,
  rInner: number,
  rOuter: number,
  startDeg: number,
  endDeg: number
) {
  const outerStart = polar(cx, cy, rOuter, startDeg);
  const outerEnd = polar(cx, cy, rOuter, endDeg);
  const innerEnd = polar(cx, cy, rInner, endDeg);
  const innerStart = polar(cx, cy, rInner, startDeg);
  const largeArc = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;

  return [
    `M ${outerStart.x} ${outerStart.y}`,
    `A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${outerEnd.x} ${outerEnd.y}`,
    `L ${innerEnd.x} ${innerEnd.y}`,
    `A ${rInner} ${rInner} 0 ${largeArc} 0 ${innerStart.x} ${innerStart.y}`,
    "Z",
  ].join(" ");
}

const MOBILE_QUICK_ACTIONS = [
  {
    id: "m-pharma",
    labelEn: "Pharma Search",
    labelBn: "ওষুধ খুঁজুন",
    subEn: "Digital & manual stock",
    href: "/app/medicines",
    role: "patient" as const,
    accountId: "usr-patient-1",
    icon: Search,
    accent: "teal" as const,
  },
  {
    id: "m-rx",
    labelEn: "Upload Prescription",
    labelBn: "প্রেসক্রিপশন আপলোড",
    subEn: "Photo & handwriting assist",
    href: "/app/rx-scan",
    role: "patient" as const,
    accountId: "usr-patient-1",
    icon: FileScan,
    accent: "teal" as const,
  },
  {
    id: "m-pickups",
    labelEn: "My Pickups",
    labelBn: "রিজার্ভেশন ট্র্যাক",
    subEn: "5-step counter status",
    href: "/app/reservations",
    role: "patient" as const,
    accountId: "usr-patient-1",
    icon: PackageCheck,
    accent: "teal" as const,
  },
  {
    id: "m-store",
    labelEn: "Store Portal",
    labelBn: "ফার্মেসি পোর্টাল",
    subEn: "Inventory & QR sales",
    href: "/pharmacy",
    role: "pharmacy" as const,
    accountId: "usr-pharma-1",
    icon: Store,
    accent: "teal" as const,
  },
  {
    id: "m-blood",
    labelEn: "Blood Discovery",
    labelBn: "রক্ত অনুসন্ধান",
    subEn: "Donors & blood banks",
    href: "/app/blood?tab=discovery",
    role: "patient" as const,
    accountId: "usr-patient-1",
    icon: HeartHandshake,
    accent: "blood" as const,
  },
  {
    id: "m-safety",
    labelEn: "4-Mo Donor Safety",
    labelBn: "৪-মাস সুরক্ষা",
    subEn: "120-day health tracker",
    href: "/app/blood?tab=safety",
    role: "patient" as const,
    accountId: "usr-patient-1",
    icon: ShieldCheck,
    accent: "blood" as const,
  },
  {
    id: "m-chat",
    labelEn: "Private Connect",
    labelBn: "প্রাইভেট চ্যাট",
    subEn: "Consent-based chat",
    href: "/app/blood?tab=connect",
    role: "patient" as const,
    accountId: "usr-patient-1",
    icon: MessageSquareLock,
    accent: "blood" as const,
  },
  {
    id: "m-future",
    labelEn: "Future Plans",
    labelBn: "ভবিষ্যৎ পরিকল্পনা",
    subEn: "Delivery & In-App Pay",
    href: "/app/future-plans",
    role: "patient" as const,
    accountId: "usr-patient-1",
    icon: Sparkles,
    accent: "rescue" as const,
  },
  {
    id: "m-profile",
    labelEn: "My Profile",
    labelBn: "আমার প্রোফাইল",
    subEn: "Account & saved areas",
    href: "/app/profile",
    role: "patient" as const,
    accountId: "usr-patient-1",
    icon: UserRound,
    accent: "teal" as const,
  },
];

function ConcentricServiceHubInner({
  className,
  variant = "landing",
  defaultCollapsed = false,
}: {
  className?: string;
  variant?: "landing" | "hub-home" | "app-nav";
  defaultCollapsed?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { user, loginAsAccount } = useAuth();
  const { t } = useLanguage();

  const [activeSeg, setActiveSeg] = useState<HubSegmentSpec | null>(null);
  const [collapsed, setCollapsed] = useState(
    variant === "app-nav" || variant === "hub-home" ? defaultCollapsed : false
  );
  const manualOpenScrollYRef = useRef<number | null>(null);

  const searchKey = searchParams?.toString() ?? "";

  /* Auto-collapse on route or tab change when used as app-nav on subpages */
  useEffect(() => {
    if (variant === "landing") {
      setCollapsed(false);
      return;
    }
    if (variant === "app-nav") {
      manualOpenScrollYRef.current = null;
      setCollapsed(true);
    }
  }, [pathname, searchKey, variant]);

  /* Auto-collapse once user scrolls down past the wheel in app-nav */
  useEffect(() => {
    if (variant !== "app-nav" || collapsed) return;
    const onScroll = () => {
      const y = window.scrollY;
      if (manualOpenScrollYRef.current !== null) {
        if (y - manualOpenScrollYRef.current > 280) {
          manualOpenScrollYRef.current = null;
          setCollapsed(true);
        }
        return;
      }
      if (y > 320) {
        setCollapsed(true);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [variant, collapsed]);

  /* Generous 24px buffer between inner semi-disks and central Dhaka Map phone frame */
  const cxL = 450;
  const cxR = 630;
  const cy = 250;

  const rInner = 86;
  const rMidIn = 91;
  const rMidOut = 156;
  const rOuterIn = 161;
  const rOuterOut = 252;

  const navigateSegment = (seg: HubSegmentSpec) => {
    if (!user || user.role !== seg.requiredRole) {
      loginAsAccount(seg.demoAccountId);
    }

    if (variant === "app-nav") {
      manualOpenScrollYRef.current = null;
      setCollapsed(true);
    }

    const isSameMedicinesPage =
      variant === "app-nav" &&
      pathname === "/app/medicines" &&
      (seg.href === "/app/medicines" || seg.href.startsWith("/app/medicines?"));

    router.push(seg.href);

    if (isSameMedicinesPage) {
      window.requestAnimationFrame(() => {
        const target = document.getElementById("medicine-search-workspace");
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }
  };

  const renderWedge = (seg: HubSegmentSpec) => {
    const cx = seg.domain === "pharma" ? cxL : cxR;
    const isBlood = seg.domain === "blood";
    const midDeg = (seg.startDeg + seg.endDeg) / 2;

    let d = "";
    let labelPos = { x: cx, y: cy };

    if (seg.ring === "inner") {
      d = describeSemidisk(cx, cy, rInner, seg.startDeg, seg.endDeg);
      labelPos = polar(cx, cy, 46, isBlood ? 0 : 180);
    } else if (seg.ring === "middle") {
      d = describeAnnularWedge(
        cx,
        cy,
        rMidIn,
        rMidOut,
        seg.startDeg,
        seg.endDeg
      );
      labelPos = polar(cx, cy, (rMidIn + rMidOut) / 2, midDeg);
    } else {
      d = describeAnnularWedge(
        cx,
        cy,
        rOuterIn,
        rOuterOut,
        seg.startDeg,
        seg.endDeg
      );
      labelPos = polar(cx, cy, (rOuterIn + rOuterOut) / 2, midDeg);
    }

    const strokeColor =
      seg.ring === "inner"
        ? isBlood
          ? "rgba(251, 113, 133, 0.45)"
          : "rgba(20, 184, 166, 0.45)"
        : "rgba(255, 255, 255, 0.14)";

    const title = t(seg.titleEn, seg.titleBn);
    const sub = t(seg.subEn, seg.subBn);

    return (
      <g
        key={seg.id}
        role="button"
        tabIndex={0}
        aria-label={`${title} — ${sub}`}
        onClick={() => navigateSegment(seg)}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") setActiveSeg(seg);
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") {
            setActiveSeg((prev) => (prev?.id === seg.id ? null : prev));
          }
        }}
        onFocus={() => setActiveSeg(seg)}
        onBlur={() =>
          setActiveSeg((prev) => (prev?.id === seg.id ? null : prev))
        }
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            navigateSegment(seg);
          }
        }}
        className={cn("hub-segment", isBlood && "hub-segment-blood")}
      >
        <path
          d={d}
          fill={seg.fill}
          stroke={strokeColor}
          strokeWidth={seg.ring === "inner" ? 1.6 : 1}
        />

        {seg.ring === "inner" ? (
          <g
            transform={`translate(${labelPos.x}, ${labelPos.y})`}
            pointerEvents="none"
          >
            {isBlood ? (
              <path
                d="M 0 -30 C -6 -21 -10 -16 -10 -11 A 10 10 0 1 0 10 -11 C 10 -16 6 -21 0 -30 Z"
                fill="#FB7185"
              />
            ) : (
              <g transform="translate(0, -20) rotate(-35)">
                <rect
                  x="-11"
                  y="-5.5"
                  width="22"
                  height="11"
                  rx="5.5"
                  fill="#E6F6F0"
                />
                <path
                  d="M 0 -5.5 L 5.5 -5.5 A 5.5 5.5 0 0 1 5.5 5.5 L 0 5.5 Z"
                  fill="#2DD4BF"
                />
              </g>
            )}
            <text
              x="0"
              y="6"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="14"
              fontWeight="800"
            >
              {title}
            </text>
            <text
              x="0"
              y="22"
              textAnchor="middle"
              fill={isBlood ? "#FECDD3" : "#CCFBF1"}
              fontSize="10.5"
              fontWeight="600"
            >
              {sub}
            </text>
          </g>
        ) : (
          <g
            transform={`translate(${labelPos.x}, ${labelPos.y})`}
            pointerEvents="none"
          >
            <text
              x="0"
              y="-3"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="11.5"
              fontWeight="700"
            >
              {title}
            </text>
            <text
              x="0"
              y="12"
              textAnchor="middle"
              fill="rgba(255, 255, 255, 0.84)"
              fontSize="9.5"
              fontWeight="500"
            >
              {sub}
            </text>
          </g>
        )}
      </g>
    );
  };

  return (
    <nav
      aria-label={t(
        "ShebaSetu service navigation wheel",
        "সেবাসেতু সার্ভিস নেভিগেশন হুইল"
      )}
      className={cn(
        "ss-glass-card rounded-[24px] p-4 sm:p-6 lg:p-7",
        variant === "app-nav" && "rounded-[20px] p-3.5 sm:p-5",
        className
      )}
    >
      {variant === "app-nav" || variant === "hub-home" ? (
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-8 h-8 rounded-[10px] bg-[var(--surface-tinted)] border border-[var(--color-primary)]/30 text-[var(--color-primary)] flex items-center justify-center shrink-0">
              <Compass className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-bold text-[var(--color-heading)] truncate">
                {variant === "hub-home"
                  ? t("All services", "সব সেবা")
                  : t("ShebaSetu Navigation Wheel", "সেবাসেতু নেভিগেশন হুইল")}
              </p>
              <p className="text-[11px] text-[var(--color-muted)] truncate">
                {t(
                  "Single-click any slice to open Pharma, Upload Rx, Blood, or Store Portal",
                  "যেকোনো অংশে একবার ক্লিক করে সরাসরি সেই মডিউলে যান"
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {variant === "app-nav" ? (
              <button
                type="button"
                onClick={() => router.push("/app")}
                className="min-h-9 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-xs font-semibold whitespace-nowrap bg-[var(--surface-tinted)] border border-[var(--color-primary)]/35 text-[var(--color-primary)] hover:border-[var(--color-primary)] transition-colors"
              >
                <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {t("Home Hub", "হোম হাব")}
              </button>
            ) : null}
            {variant === "app-nav" ? (
              <>
                <button
                  type="button"
                  onClick={() => router.push("/app/future-plans")}
                  className="min-h-9 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-xs font-semibold whitespace-nowrap bg-[var(--surface-elevated)] border border-[#B45309]/35 text-[#B45309] dark:text-[#FBBF24] hover:border-[#B45309] transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  {t("Future Plans", "ভবিষ্যৎ পরিকল্পনা")}
                </button>
                <button
                  type="button"
                  onClick={() => router.push("/app/profile")}
                  className="min-h-9 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-xs font-semibold whitespace-nowrap bg-[var(--surface-elevated)] border border-[var(--border-strong)] text-[var(--color-heading)] hover:border-[var(--color-primary)] transition-colors"
                >
                  <UserRound className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  {t("Profile", "প্রোফাইল")}
                </button>
              </>
            ) : null}
            {variant === "app-nav" || variant === "hub-home" ? (
              <button
                type="button"
                aria-expanded={!collapsed}
                onClick={() =>
                  setCollapsed((prev) => {
                    const next = !prev;
                    manualOpenScrollYRef.current = next ? null : window.scrollY;
                    return next;
                  })
                }
                className="min-h-9 inline-flex items-center gap-1 px-3 py-1.5 rounded-[10px] text-xs font-semibold whitespace-nowrap bg-[var(--surface-card)] border border-[var(--border-strong)] text-[var(--color-heading)] hover:bg-[var(--surface-elevated)] transition-colors"
              >
                {collapsed ? (
                  <>
                    {variant === "hub-home"
                      ? t("View all services", "সব সেবা খুলুন")
                      : t("Open wheel", "হুইল খুলুন")}
                    <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </>
                ) : (
                  <>
                    {variant === "hub-home"
                      ? t("Hide services", "সেবা লুকান")
                      : t("Hide wheel", "হুইল লুকান")}
                    <ChevronUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </>
                )}
              </button>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-center sm:text-left">
          <p className="w-full text-center text-xs font-semibold text-[var(--color-primary)]">
            {t(
              "Click any segment on the left (Pharmacy) or right (Blood Network) to launch that module immediately",
              "বাম পাশের (ফার্মেসি) বা ডান পাশের (ব্লাড নেটওয়ার্ক) যেকোনো অংশে ক্লিক করে সরাসরি সেই মডিউলে যান"
            )}
          </p>
        </div>
      )}

      {!collapsed ? (
        <div
          className={cn(
            (variant === "app-nav" || variant === "hub-home") &&
              "mt-3 pt-3 border-t border-[var(--border-default)]"
          )}
        >
          {/* Desktop, Tablet & Mobile Interactive Concentric SVG Hub */}
          <div className="w-full overflow-hidden">
            <svg
              viewBox="0 0 1080 500"
              role="group"
              aria-label={t(
                "Interactive ShebaSetu Pharmacy and Blood Network Hub",
                "সেবাসেতু ফার্মেসি ও ব্লাড নেটওয়ার্ক ইন্টারেক্টিভ হাব"
              )}
              className={cn(
                "w-full h-auto select-none",
                variant === "app-nav" ? "max-h-[410px]" : "max-h-[465px]"
              )}
            >
              {/* Subtle Decorative ECG Lifelines (<= 0.06 opacity so they never compete with labels) */}
              <polyline
                points="20,250 106,250 120,228 134,274 148,242 160,250 186,250"
                fill="none"
                stroke="#0F8A82"
                strokeOpacity="0.06"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polyline
                points="894,250 920,250 932,242 946,274 960,228 974,250 1060,250"
                fill="none"
                stroke="#C81E3A"
                strokeOpacity="0.06"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Left Hemisphere: ShebaSetu Pharma */}
              {PHARMA_SEGMENTS.map(renderWedge)}

              {/* Right Hemisphere: ShebaSetu Blood */}
              {BLOOD_SEGMENTS.map(renderWedge)}

              {/* Centerpiece Smartphone Frame w/ Clean 8px Buffer Ring (cx = 540, x = 474..606) */}
              <g aria-hidden="true">
                {/* Clean protective surface buffer ring separating arcs from phone frame */}
                <rect
                  x="466"
                  y="80"
                  width="148"
                  height="340"
                  rx="30"
                  fill="var(--surface-canvas)"
                  fillOpacity="0.92"
                />
                <rect
                  x="474"
                  y="88"
                  width="132"
                  height="324"
                  rx="24"
                  fill="var(--surface-card)"
                  stroke="var(--border-strong)"
                  strokeWidth="2.5"
                />
                <rect
                  x="479"
                  y="93"
                  width="122"
                  height="314"
                  rx="20"
                  fill="var(--surface-elevated)"
                  stroke="var(--color-primary)"
                  strokeOpacity="0.55"
                  strokeWidth="1.2"
                />
                {/* Speaker Notch */}
                <rect
                  x="518"
                  y="103"
                  width="44"
                  height="4.5"
                  rx="2.25"
                  fill="var(--border-strong)"
                />

                {/* Medical Cross Emblem */}
                <circle
                  cx="540"
                  cy="154"
                  r="22"
                  fill="rgba(15, 138, 130, 0.16)"
                  stroke="#0F8A82"
                  strokeWidth="1.5"
                />
                <path
                  d="M 540 144 V 164 M 530 154 H 550"
                  stroke="#2DD4BF"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />

                {/* Subtle Dhaka Street Grid Lines inside Phone */}
                <g stroke="var(--border-default)" strokeOpacity="0.72" strokeWidth="1">
                  <line x1="484" y1="205" x2="596" y2="255" />
                  <line x1="484" y1="275" x2="596" y2="215" />
                  <line x1="484" y1="315" x2="596" y2="345" />
                  <line x1="515" y1="190" x2="502" y2="355" />
                  <line x1="568" y1="190" x2="578" y2="355" />
                </g>

                {/* Dual Service Connection Arcs */}
                <path
                  d="M 484 282 Q 522 312 564 268"
                  fill="none"
                  stroke="#14B8A6"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  d="M 512 288 Q 555 296 596 248"
                  fill="none"
                  stroke="#FB7185"
                  strokeWidth="2"
                  strokeLinecap="round"
                />

                {/* Pulsing Pharma Pin */}
                <circle
                  cx="516"
                  cy="291"
                  r="11"
                  fill="rgba(20, 184, 166, 0.28)"
                  className="pulse-pin"
                />
                <circle
                  cx="516"
                  cy="291"
                  r="5.5"
                  fill="#14B8A6"
                  stroke="#FFFFFF"
                  strokeWidth="1.6"
                />

                {/* Pulsing Blood Pin */}
                <circle
                  cx="565"
                  cy="268"
                  r="11"
                  fill="rgba(251, 113, 133, 0.28)"
                  className="pulse-pin"
                />
                <circle
                  cx="565"
                  cy="268"
                  r="5.5"
                  fill="#FB7185"
                  stroke="#FFFFFF"
                  strokeWidth="1.6"
                />

                {/* Bottom Map Badge */}
                <rect
                  x="490"
                  y="358"
                  width="100"
                  height="26"
                  rx="13"
                  fill="var(--surface-card)"
                  stroke="var(--border-default)"
                  strokeWidth="1"
                />
                <text
                  x="540"
                  y="374.5"
                  textAnchor="middle"
                  fill="var(--color-heading)"
                  fontSize="9.5"
                  fontWeight="700"
                >
                  {t("Dhaka Demo Map", "ঢাকা ডেমো ম্যাপ")}
                </text>
              </g>
            </svg>
          </div>

          {/* Fixed-Height Hover/Focus Preview Bar (Zero Layout Shift on Pointer Enter) */}
          <div
            role="status"
            aria-atomic="true"
            className="mt-2 min-h-12 ss-recessed rounded-[14px] px-4 py-2.5 flex items-center justify-between gap-3"
          >
            {activeSeg ? (
              <>
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white whitespace-nowrap shrink-0",
                      activeSeg.domain === "blood"
                        ? "bg-[#C81E3A]"
                        : "bg-[var(--color-primary)]"
                    )}
                  >
                    {activeSeg.domain === "blood" ? (
                      <Droplets className="w-3 h-3 shrink-0" aria-hidden="true" />
                    ) : (
                      <Pill className="w-3 h-3 shrink-0" aria-hidden="true" />
                    )}
                    {t(activeSeg.titleEn, activeSeg.titleBn)}
                  </span>
                  <p className="text-xs sm:text-sm text-[var(--color-heading)] font-medium truncate">
                    {t(activeSeg.descEn, activeSeg.descBn)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateSegment(activeSeg)}
                  className="text-xs font-bold text-[var(--color-primary)] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  {t("Open module", "খুলুন")}
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </button>
              </>
            ) : (
              <div className="w-full flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-muted)]">
                <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
                  <MapPin
                    className="w-3.5 h-3.5 text-[var(--color-primary)] shrink-0"
                    aria-hidden="true"
                  />
                  <span className="truncate">
                    {t(
                      "Single-click any wheel slice to open that module directly.",
                      "যেকোনো স্লাইসে একবার ক্লিক করলেই সরাসরি সেই মডিউল খুলবে।"
                    )}
                  </span>
                </span>
                <span className="font-semibold text-[var(--color-heading)] whitespace-nowrap shrink-0">
                  {t("14 interactive slices", "১৪টি মডিউল")}
                </span>
              </div>
            )}
          </div>

          {/* Mobile Touch-First Quick Grid (< 640px) */}
          <div className="sm:hidden mt-4 pt-4 border-t border-[var(--border-default)] grid grid-cols-2 gap-2">
            {MOBILE_QUICK_ACTIONS.map((item) => {
              const Icon = item.icon;
              const isBlood = item.accent === "blood";
              const isRescue = item.accent === "rescue";
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (!user || user.role !== item.role) {
                      loginAsAccount(item.accountId);
                    }
                    if (variant === "app-nav") {
                      manualOpenScrollYRef.current = null;
                      setCollapsed(true);
                    }
                    router.push(item.href);
                  }}
                  className={cn(
                    "min-h-12 text-left rounded-[12px] border p-2.5 flex items-center gap-2.5 transition-colors",
                    isBlood
                      ? "border-[#C81E3A]/35 bg-[var(--surface-elevated)] hover:border-[#C81E3A]"
                      : isRescue
                      ? "border-[#B45309]/35 bg-[var(--surface-elevated)] hover:border-[#B45309]"
                      : "border-[var(--border-strong)] bg-[var(--surface-elevated)] hover:border-[var(--color-primary)]"
                  )}
                >
                  <span
                    className={cn(
                      "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-white",
                      isBlood
                        ? "bg-[#C81E3A]"
                        : isRescue
                        ? "bg-[#B45309]"
                        : "bg-[var(--color-primary)]"
                    )}
                  >
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-bold text-[var(--color-heading)] truncate">
                      {t(item.labelEn, item.labelBn)}
                    </span>
                    <span className="block text-[10px] text-[var(--color-muted)] truncate">
                      {item.subEn}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </nav>
  );
}

export function ConcentricServiceHub(props: {
  className?: string;
  variant?: "landing" | "hub-home" | "app-nav";
  defaultCollapsed?: boolean;
}) {
  return (
    <Suspense
      fallback={
        <div
          aria-hidden="true"
          className="ss-glass-card rounded-[20px] h-16"
        />
      }
    >
      <ConcentricServiceHubInner {...props} />
    </Suspense>
  );
}
