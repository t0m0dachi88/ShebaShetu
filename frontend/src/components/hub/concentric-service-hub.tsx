"use client";

import React, { Suspense, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ChevronRight,
  FileScan,
  HeartHandshake,
  MessageSquareLock,
  PackageCheck,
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
    fill: "#064E49",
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
    startDeg: 91.5,
    endDeg: 178.8,
    fill: "#0B7A72",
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
    startDeg: 181.2,
    endDeg: 268.5,
    fill: "#08625C",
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
    startDeg: 91.5,
    endDeg: 134.2,
    fill: "#075650",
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
    startDeg: 136.2,
    endDeg: 178.8,
    fill: "#0D877E",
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
    startDeg: 181.2,
    endDeg: 223.8,
    fill: "#075650",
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
      "Open Partner Pharmacy Portal for barcode/QR counter sales, register digitization, and stock sync.",
    descBn:
      "পার্টনার ফার্মেসি পোর্টালে ইনভেন্টরি, রেজিস্টার ও কাউন্টার সেল পরিচালনা করুন।",
    href: "/pharmacy",
    requiredRole: "pharmacy",
    demoAccountId: "usr-pharma-1",
    startDeg: 225.8,
    endDeg: 268.5,
    fill: "#0D877E",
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
    href: "/app/blood",
    requiredRole: "patient",
    demoAccountId: "usr-patient-1",
    startDeg: -90,
    endDeg: 90,
    fill: "#4C0F1C",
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
    href: "/app/blood/find",
    requiredRole: "patient",
    demoAccountId: "usr-patient-1",
    startDeg: -88.5,
    endDeg: -1.2,
    fill: "#A6172D",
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
    href: "/app/blood/find?source=donors",
    requiredRole: "patient",
    demoAccountId: "usr-patient-1",
    startDeg: 1.2,
    endDeg: 88.5,
    fill: "#8C1427",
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
    href: "/app/blood/request",
    requiredRole: "patient",
    demoAccountId: "usr-patient-1",
    startDeg: -88.5,
    endDeg: -45.8,
    fill: "#751121",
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
    href: "/app/blood/safety?view=tracker",
    requiredRole: "patient",
    demoAccountId: "usr-patient-1",
    startDeg: -43.8,
    endDeg: -1.2,
    fill: "#BE1931",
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
    href: "/app/blood/chat",
    requiredRole: "patient",
    demoAccountId: "usr-patient-1",
    startDeg: 1.2,
    endDeg: 43.8,
    fill: "#751121",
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
    href: "/app/blood/request",
    requiredRole: "patient",
    demoAccountId: "usr-patient-1",
    startDeg: 45.8,
    endDeg: 88.5,
    fill: "#BE1931",
  },
];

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

const MOBILE_DIRECTORY = [
  {
    id: "m-pharma",
    labelEn: "Medicine Search",
    labelBn: "ওষুধ খুঁজুন",
    href: "/app/medicines",
    role: "patient" as const,
    accountId: "usr-patient-1",
    icon: Search,
    domain: "pharma" as const,
  },
  {
    id: "m-rx",
    labelEn: "Upload Prescription",
    labelBn: "প্রেসক্রিপশন আপলোড",
    href: "/app/rx-scan",
    role: "patient" as const,
    accountId: "usr-patient-1",
    icon: FileScan,
    domain: "pharma" as const,
  },
  {
    id: "m-pickups",
    labelEn: "Reservations & Pickups",
    labelBn: "রিজার্ভেশন ট্র্যাক",
    href: "/app/reservations",
    role: "patient" as const,
    accountId: "usr-patient-1",
    icon: PackageCheck,
    domain: "pharma" as const,
  },
  {
    id: "m-store",
    labelEn: "Partner Pharmacy Portal",
    labelBn: "ফার্মেসি পোর্টাল",
    href: "/pharmacy",
    role: "pharmacy" as const,
    accountId: "usr-pharma-1",
    icon: Store,
    domain: "pharma" as const,
  },
  {
    id: "m-blood",
    labelEn: "Blood Network Hub",
    labelBn: "ব্লাড হাব",
    href: "/app/blood",
    role: "patient" as const,
    accountId: "usr-patient-1",
    icon: HeartHandshake,
    domain: "blood" as const,
  },
  {
    id: "m-safety",
    labelEn: "Donor & 120-Day Safety",
    labelBn: "১২০-দিন দাতা সুরক্ষা",
    href: "/app/blood/safety",
    role: "patient" as const,
    accountId: "usr-patient-1",
    icon: ShieldCheck,
    domain: "blood" as const,
  },
  {
    id: "m-chat",
    labelEn: "Private Connect Chat",
    labelBn: "প্রাইভেট চ্যাট",
    href: "/app/blood/chat",
    role: "patient" as const,
    accountId: "usr-patient-1",
    icon: MessageSquareLock,
    domain: "blood" as const,
  },
  {
    id: "m-future",
    labelEn: "Roadmap & Planned Modules",
    labelBn: "ভবিষ্যৎ পরিকল্পনা",
    href: "/app/future-plans",
    role: "patient" as const,
    accountId: "usr-patient-1",
    icon: Sparkles,
    domain: "pharma" as const,
  },
  {
    id: "m-profile",
    labelEn: "Account & Saved Area",
    labelBn: "প্রোফাইল",
    href: "/app/profile",
    role: "patient" as const,
    accountId: "usr-patient-1",
    icon: UserRound,
    domain: "pharma" as const,
  },
];

function ConcentricServiceHubInner({
  className,
  variant = "landing",
  onNavigate,
}: {
  className?: string;
  variant?: "landing" | "hub-home" | "app-nav" | "modal";
  defaultCollapsed?: boolean;
  onNavigate?: () => void;
}) {
  const router = useRouter();
  const { user, loginAsAccount } = useAuth();
  const { t } = useLanguage();

  const [activeSeg, setActiveSeg] = useState<HubSegmentSpec | null>(null);

  const cxL = 456;
  const cxR = 624;
  const cy = 246;

  const rInner = 84;
  const rMidIn = 88;
  const rMidOut = 154;
  const rOuterIn = 158;
  const rOuterOut = 242;

  const navigateSegment = (seg: HubSegmentSpec) => {
    if (!user || user.role !== seg.requiredRole) {
      loginAsAccount(seg.demoAccountId);
    }
    onNavigate?.();
    router.push(seg.href);
  };

  const renderWedge = (seg: HubSegmentSpec) => {
    const cx = seg.domain === "pharma" ? cxL : cxR;
    const isBlood = seg.domain === "blood";
    const midDeg = (seg.startDeg + seg.endDeg) / 2;

    let d = "";
    let labelPos = { x: cx, y: cy };

    if (seg.ring === "inner") {
      d = describeSemidisk(cx, cy, rInner, seg.startDeg, seg.endDeg);
      labelPos = polar(cx, cy, 45, isBlood ? 0 : 180);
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

    const isHovered = activeSeg?.id === seg.id;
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
        className="hub-segment"
      >
        <path
          d={d}
          fill={seg.fill}
          stroke="var(--surface-card)"
          strokeWidth={isHovered ? 2.2 : 1.5}
        />

        {seg.ring === "inner" ? (
          <g
            transform={`translate(${labelPos.x}, ${labelPos.y})`}
            pointerEvents="none"
          >
            <text
              x="0"
              y="-2"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="14.5"
              fontWeight="700"
              letterSpacing="-0.01em"
            >
              {title}
            </text>
            <text
              x="0"
              y="14"
              textAnchor="middle"
              fill={isBlood ? "#FDA4AF" : "#99F6E4"}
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
              y="11.5"
              textAnchor="middle"
              fill="rgba(255, 255, 255, 0.82)"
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
        variant === "modal"
          ? "bg-transparent"
          : "rounded-[12px] border border-[var(--border-default)] bg-[var(--surface-card)] overflow-hidden",
        className
      )}
    >
      {/* Architectural Concentric Transit Dial (Tablet & Desktop >= 640px) */}
      <div className="hidden sm:block px-4 pt-4 pb-2 sm:px-6 sm:pt-5">
        <svg
          viewBox="0 0 1080 492"
          role="group"
          aria-label={t(
            "Interactive ShebaSetu Pharmacy and Blood Network Dial",
            "সেবাসেতু ফার্মেসি ও ব্লাড নেটওয়ার্ক ইন্টারেক্টিভ ডায়াল"
          )}
          className="w-full h-auto max-h-[440px] select-none"
        >
          {/* Subtle Horizontal Axis Ticks */}
          <line
            x1="156"
            y1="246"
            x2="206"
            y2="246"
            stroke="var(--border-strong)"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <line
            x1="874"
            y1="246"
            x2="924"
            y2="246"
            stroke="var(--border-strong)"
            strokeWidth="1"
            strokeDasharray="3 3"
          />

          {/* Left Hemisphere: ShebaSetu Pharma */}
          {PHARMA_SEGMENTS.map(renderWedge)}

          {/* Right Hemisphere: ShebaSetu Blood */}
          {BLOOD_SEGMENTS.map(renderWedge)}

          {/* Precision Architectural Center Spine (Replaces Cartoon Phone Frame) */}
          <g aria-hidden="true">
            <rect
              x="472"
              y="84"
              width="136"
              height="324"
              rx="18"
              fill="var(--surface-card)"
            />
            <rect
              x="480"
              y="92"
              width="120"
              height="308"
              rx="14"
              fill="var(--surface-subtle)"
              stroke="var(--border-strong)"
              strokeWidth="1.25"
            />

            {/* Minimal Civic Bridge + Medical Cross Medallion */}
            <circle
              cx="540"
              cy="158"
              r="22"
              fill="var(--surface-card)"
              stroke="var(--border-strong)"
              strokeWidth="1.2"
            />
            <path
              d="M 540 148 V 164 M 532 156 H 548"
              stroke="var(--color-primary)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M 527 170 Q 540 163 553 170"
              fill="none"
              stroke="#BE1931"
              strokeWidth="2"
              strokeLinecap="round"
            />

            {/* Coordinate Crosshair & Dual Domain Connectors */}
            <line
              x1="494"
              y1="246"
              x2="586"
              y2="246"
              stroke="var(--border-strong)"
              strokeWidth="1"
            />
            <line
              x1="540"
              y1="204"
              x2="540"
              y2="296"
              stroke="var(--border-strong)"
              strokeWidth="1"
            />

            {/* Pharma Node (Left) */}
            <circle
              cx="516"
              cy="246"
              r="9"
              fill="rgba(13, 135, 126, 0.24)"
              className="pulse-pin"
            />
            <circle cx="516" cy="246" r="4.5" fill="#0D877E" />

            {/* Blood Node (Right) */}
            <circle
              cx="564"
              cy="246"
              r="9"
              fill="rgba(190, 25, 49, 0.24)"
              className="pulse-pin"
            />
            <circle cx="564" cy="246" r="4.5" fill="#BE1931" />

            {/* Crisp Station Label */}
            <text
              x="540"
              y="338"
              textAnchor="middle"
              fill="var(--color-heading)"
              fontSize="11"
              fontWeight="700"
            >
              ShebaSetu
            </text>
            <text
              x="540"
              y="354"
              textAnchor="middle"
              fill="var(--color-muted)"
              fontSize="9.5"
              fontWeight="600"
            >
              {t("Dhaka Corridor", "ঢাকা করিডোর")}
            </text>
          </g>
        </svg>
      </div>

      {/* Single-Line Readout Footer (>= 640px) — Zero Layout Shift */}
      <div
        role="status"
        aria-atomic="true"
        className={cn(
          "hidden sm:flex min-h-11 px-5 py-2.5 items-center justify-between gap-4 text-xs",
          variant === "modal"
            ? "rounded-[10px] bg-[var(--surface-subtle)]"
            : "border-t border-[var(--border-default)] bg-[var(--surface-subtle)]"
        )}
      >
        {activeSeg ? (
          <>
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className={cn(
                  "w-2 h-2 rounded-full shrink-0",
                  activeSeg.domain === "blood"
                    ? "bg-[#BE1931]"
                    : "bg-[#0B7A72]"
                )}
                aria-hidden="true"
              />
              <span className="font-bold text-[var(--color-heading)] whitespace-nowrap">
                {t(activeSeg.titleEn, activeSeg.titleBn)}
              </span>
              <span className="text-[var(--color-muted)]" aria-hidden="true">
                —
              </span>
              <span className="text-[var(--color-body)] truncate">
                {t(activeSeg.descEn, activeSeg.descBn)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => navigateSegment(activeSeg)}
              className="font-semibold text-[var(--color-primary)] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              {t("Open", "খুলুন")}
              <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </button>
          </>
        ) : (
          <div className="w-full flex items-center justify-between gap-4 text-[var(--color-muted)]">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--color-heading)]">
                <span
                  className="w-2 h-2 rounded-full bg-[#0B7A72]"
                  aria-hidden="true"
                />
                {t("Pharma", "ফার্মেসি")}
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--color-heading)]">
                <span
                  className="w-2 h-2 rounded-full bg-[#BE1931]"
                  aria-hidden="true"
                />
                {t("Blood Network", "ব্লাড নেটওয়ার্ক")}
              </span>
            </div>
            <span className="tabular-nums">
              {t("Select any segment to open", "যেকোনো অংশে ক্লিক করে খুলুন")}
            </span>
          </div>
        )}
      </div>

      {/* Mobile Directory List (< 640px) — Clean Structural Hairlines, Zero Box Clutter */}
      <ul className="sm:hidden divide-y divide-[var(--border-default)]">
        {MOBILE_DIRECTORY.map((item) => {
          const Icon = item.icon;
          const isBlood = item.domain === "blood";
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => {
                  if (!user || user.role !== item.role) {
                    loginAsAccount(item.accountId);
                  }
                  onNavigate?.();
                  router.push(item.href);
                }}
                className="w-full min-h-12 px-4 py-3 text-left flex items-center justify-between gap-3 hover:bg-[var(--surface-elevated)] transition-colors"
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={cn(
                      "w-4 h-4 shrink-0",
                      isBlood ? "text-[#BE1931] dark:text-[#FDA4AF]" : "text-[var(--color-primary)]"
                    )}
                    aria-hidden="true"
                  />
                  <span className="text-sm font-semibold text-[var(--color-heading)] truncate">
                    {t(item.labelEn, item.labelBn)}
                  </span>
                </span>
                <ChevronRight
                  className="w-4 h-4 text-[var(--color-muted)] shrink-0"
                  aria-hidden="true"
                />
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function ConcentricServiceHub(props: {
  className?: string;
  variant?: "landing" | "hub-home" | "app-nav" | "modal";
  defaultCollapsed?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <Suspense
      fallback={
        <div
          aria-hidden="true"
          className="rounded-[12px] border border-[var(--border-default)] bg-[var(--surface-card)] h-64"
        />
      }
    >
      <ConcentricServiceHubInner {...props} />
    </Suspense>
  );
}
