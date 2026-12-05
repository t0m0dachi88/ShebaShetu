"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Activity,
  Building2,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  Flag,
  HeartHandshake,
  Lock,
  MapPin,
  MessageSquareLock,
  Phone,
  Plus,
  Send,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  UserCheck,
  UserPlus,
} from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Modal } from "@/components/ui/modal";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import {
  FormField,
  PrimaryButton,
  SecondaryButton,
  StatusBadge,
} from "@/components/ui/primitives";
import { useAuth } from "@/context/auth-context";
import { useDemo } from "@/context/demo-context";
import { useLanguage } from "@/context/language-context";
import {
  DONOR_COOLDOWN_DAYS,
  getDonorDaysSinceLastDonation,
  getRemainingCooldownDays,
  isDonorInCooldown,
} from "@/lib/business-rules";
import { cn, formatDateTime } from "@/lib/utils";
import type { BloodDonor, BloodGroup, BloodRequestStatus } from "@/types/shebasetu";

type BloodTab = "discovery" | "safety" | "connect";

const BLOOD_GROUPS: BloodGroup[] = [
  "A+",
  "A-",
  "B+",
  "B-",
  "O+",
  "O-",
  "AB+",
  "AB-",
];

const QUICK_REPLIES = [
  {
    en: "We are at the 2nd floor transfusion desk.",
    bn: "আমরা ২য় তলার ট্রান্সফিউশন ডেস্কে আছি।",
  },
  {
    en: "Could you come by 10:00 AM for screening?",
    bn: "স্ক্রিনিংয়ের জন্য সকাল ১০:০০ টার মধ্যে আসতে পারবেন?",
  },
  {
    en: "Thank you — please message when you arrive.",
    bn: "ধন্যবাদ — পৌঁছালে অনুগ্রহ করে মেসেজ দেবেন।",
  },
];

function parseTabParam(raw: string | null): BloodTab {
  if (raw === "safety" || raw === "donor") return "safety";
  if (raw === "connect" || raw === "chat") return "connect";
  return "discovery";
}

function BloodProgressStepper({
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

function PatientBloodContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useLanguage();
  const { user } = useAuth();
  const {
    state,
    createBloodRequest,
    selectActiveBloodDonor,
    toggleRequesterPhoneConsent,
    sendPrivateConnectMessage,
    registerUserAsBloodDonor,
    updateDonorAvailability,
    donorRespondToRequest,
    simulateDonorCooldownDays,
    pushToast,
  } = useDemo();

  const tabParam = searchParams.get("tab");
  const [tab, setTabState] = useState<BloodTab>(() => parseTabParam(tabParam));

  useEffect(() => {
    setTabState(parseTabParam(tabParam));
  }, [tabParam]);

  const setTab = (next: BloodTab) => {
    setTabState(next);
    router.replace(`/app/blood?tab=${next}`, { scroll: false });
  };

  const [sourceView, setSourceView] = useState<"donors" | "banks">("donors");
  const [draftMsg, setDraftMsg] = useState("");
  const [reportOpen, setReportOpen] = useState(false);

  /* Selected donor for the 120-day Safety Tracker card */
  const myDonorProfile = user
    ? state.bloodDonors.find((d) => d.userId === user.id) ?? null
    : null;

  const [inspectedDonorId, setInspectedDonorId] = useState<string>("dnr-3");
  const trackedDonor =
    (myDonorProfile && inspectedDonorId === myDonorProfile.id
      ? myDonorProfile
      : state.bloodDonors.find((d) => d.id === inspectedDonorId)) ??
    myDonorProfile ??
    state.bloodDonors[0];

  /* New Request Modal */
  const [newReqOpen, setNewReqOpen] = useState(false);
  const [reqBloodGroup, setReqBloodGroup] = useState<BloodGroup>("O+");
  const [reqComponent, setReqComponent] = useState("Packed Red Cells (PRBC)");
  const [reqUnits, setReqUnits] = useState(2);
  const [reqHospital, setReqHospital] = useState(
    "City General Teaching Hospital (Demo)"
  );
  const [reqArea, setReqArea] = useState("Dhanmondi, Dhaka");

  /* Opt-In Blood Donor Registration Form State */
  const [donorBloodGroup, setDonorBloodGroup] = useState<BloodGroup>("O+");
  const [donorVerification, setDonorVerification] = useState<
    "Self-reported" | "Facility-verified"
  >("Self-reported");
  const [donorArea, setDonorArea] = useState(user?.area || "Dhanmondi, Dhaka");
  const [donorLastDate, setDonorLastDate] = useState("");
  const [donorPhone, setDonorPhone] = useState("+880 1711-004812");
  const [consentNotifications, setConsentNotifications] = useState(false);
  const [voluntaryPledge, setVoluntaryPledge] = useState(false);
  const [donorFormError, setDonorFormError] = useState("");
  const [declinedDemoRequest, setDeclinedDemoRequest] = useState(false);

  const req = state.bloodRequest;
  const isVerified = req.verificationStatus === "Hospital-verified";
  const mutualPhoneConsent =
    req.requesterConsentToSharePhone && req.donorConsentToSharePhone;

  const activeChatDonor =
    state.bloodDonors.find((d) => d.id === req.activeDonorId) ??
    state.bloodDonors[0];

  const handleRegisterDonor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!consentNotifications || !voluntaryPledge) {
      setDonorFormError(
        t(
          "Please confirm both your notification opt-in consent and the voluntary non-remunerated donation pledge.",
          "অনুগ্রহ করে নোটিফিকেশন সম্মতি এবং স্বেচ্ছায় অবাণিজ্যিক রক্তদানের অঙ্গীকার উভয়ই নিশ্চিত করুন।"
        )
      );
      return;
    }
    setDonorFormError("");
    registerUserAsBloodDonor({
      userId: user.id,
      displayName: user.name,
      bloodGroup: donorBloodGroup,
      verificationSource: donorVerification,
      generalArea: donorArea.trim() || "Dhanmondi, Dhaka",
      lastSelfReportedDonation: donorLastDate || undefined,
      phoneNumber: donorPhone,
    });
  };

  /* Derived 120-day metrics for tracked donor */
  const trackedDaysRaw = getDonorDaysSinceLastDonation(trackedDonor);
  const trackedDays = trackedDaysRaw ?? DONOR_COOLDOWN_DAYS;
  const trackedInCooldown = isDonorInCooldown(trackedDonor);
  const trackedRemaining = getRemainingCooldownDays(trackedDonor);
  const trackedPct = Math.min(
    100,
    Math.round((trackedDays / DONOR_COOLDOWN_DAYS) * 100)
  );

  return (
    <div className="space-y-6">
      {/* Header & URL-Synced Tabs */}
      <section className="bg-[var(--surface-card)] rounded-[16px] border border-[var(--border-default)] p-5 sm:p-6 pb-0">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FB7185]">
              <HeartHandshake className="w-3.5 h-3.5" aria-hidden="true" />
              {t(
                "Free Community Service · Zero Fees",
                "সম্পূর্ণ বিনামূল্যে কমিউনিটি সেবা · কোনো ফি নেই"
              )}
            </span>
            <h1 className="font-display mt-1 text-2xl sm:text-3xl font-semibold text-[var(--color-heading)]">
              {t("ShebaSetu Blood", "সেবাসেতু ব্লাড")}
            </h1>
            <p className="mt-1 text-sm text-[var(--color-body)]">
              {t(
                "Coordinate voluntary blood donors and participating blood banks with 4-month (120-day) donor recovery protection and privacy-first chat.",
                "৪-মাসের (১২০ দিন) দাতা স্বাস্থ্য-নিরাপত্তা ও প্রাইভেট চ্যাটের মাধ্যমে স্বেচ্ছাসেবী রক্তদাতা এবং ব্লাড ব্যাংকের সাথে সমন্বয় করুন।"
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setNewReqOpen(true)}
            className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-[11px] text-sm font-semibold text-white bg-[#C81E3A] hover:bg-[#A61730] transition-colors shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            {t("Request blood", "রক্তের অনুরোধ করুন")}
          </button>
        </div>

        <div
          role="tablist"
          aria-label={t("Blood sections", "রক্ত সেবা বিভাগ")}
          className="mt-5 flex gap-6 overflow-x-auto border-b border-transparent"
        >
          {(
            [
              {
                id: "discovery",
                label: t("Request & Dual Discovery", "অনুরোধ ও দাতা অনুসন্ধান"),
              },
              {
                id: "safety",
                label: myDonorProfile
                  ? t(
                      `4-Mo Safety & My Donor (${myDonorProfile.bloodGroup})`,
                      `১২০-দিন নিরাপত্তা ও দাতা (${myDonorProfile.bloodGroup})`
                    )
                  : t("4-Mo Safety & Become a Donor", "১২০-দিন নিরাপত্তা ও দাতা হন"),
              },
              {
                id: "connect",
                label: t("Private Connect", "প্রাইভেট কানেক্ট"),
              },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={cn(
                "pb-3 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors",
                tab === item.id
                  ? "text-[#FB7185] border-[#C81E3A]"
                  : "text-[var(--color-body)] border-transparent hover:text-[var(--color-heading)]"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      {/* TAB 1: REQUEST BLOOD & DUAL-SOURCE DISCOVERY */}
      {tab === "discovery" ? (
        <div className="space-y-5 fade-in">
          <section className="bg-[var(--surface-card)] rounded-[16px] border border-[var(--border-default)] p-5 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-[14px] bg-[#C81E3A] text-white flex flex-col items-center justify-center shrink-0">
                  <span className="text-xl font-extrabold leading-none">
                    {req.bloodGroup}
                  </span>
                  <span className="text-[10px] font-semibold opacity-90 mt-0.5 tabular-nums">
                    {req.unitsRequired}{" "}
                    {t(
                      req.unitsRequired === 1 ? "unit" : "units",
                      "ব্যাগ"
                    )}
                  </span>
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-[var(--color-muted)] tabular-nums whitespace-nowrap shrink-0">
                      {req.referenceCode}
                    </span>
                    {isVerified ? (
                      <StatusBadge tone="success">
                        {t("Hospital verified", "হাসপাতাল যাচাইকৃত")}
                      </StatusBadge>
                    ) : (
                      <StatusBadge tone="warning">
                        {t("Verification pending", "যাচাই অপেক্ষমাণ")}
                      </StatusBadge>
                    )}
                    <StatusBadge tone="teal">{req.status}</StatusBadge>
                  </div>
                  <h2 className="mt-1 text-base sm:text-lg font-bold text-[var(--color-heading)]">
                    {req.component} — {req.hospitalName}
                  </h2>
                  <p className="text-xs text-[var(--color-muted)] flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    {req.hospitalArea}
                    {!isVerified
                      ? t(
                          " · Switch to Hospital role to verify",
                          " · যাচাই করতে হাসপাতাল ভূমিকায় যান"
                        )
                      : ""}
                  </p>
                </div>
              </div>
            </div>

            <BloodProgressStepper status={req.status} verified={isVerified} />
          </section>

          {/* Dual-Source Discovery */}
          <section className="bg-[var(--surface-card)] rounded-[16px] border border-[var(--border-default)] overflow-hidden">
            <div className="px-5 py-4 border-b border-[var(--border-default)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div
                role="group"
                aria-label={t("Discovery source", "অনুসন্ধানের উৎস")}
                className="inline-flex rounded-[10px] bg-[var(--surface-elevated)] border border-[var(--border-default)] p-1"
              >
                <button
                  type="button"
                  aria-pressed={sourceView === "donors"}
                  onClick={() => setSourceView("donors")}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[7px] text-xs font-semibold transition-colors",
                    sourceView === "donors"
                      ? "bg-[var(--surface-card)] text-[var(--color-heading)] shadow-[var(--shadow-xs)]"
                      : "text-[var(--color-body)]"
                  )}
                >
                  <UserCheck
                    className="w-3.5 h-3.5 text-[#FB7185]"
                    aria-hidden="true"
                  />
                  {t(
                    `Voluntary donors (${state.bloodDonors.length})`,
                    `স্বেচ্ছাসেবী দাতা (${state.bloodDonors.length})`
                  )}
                </button>
                <button
                  type="button"
                  aria-pressed={sourceView === "banks"}
                  onClick={() => setSourceView("banks")}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[7px] text-xs font-semibold transition-colors",
                    sourceView === "banks"
                      ? "bg-[var(--surface-card)] text-[var(--color-heading)] shadow-[var(--shadow-xs)]"
                      : "text-[var(--color-body)]"
                  )}
                >
                  <Building2
                    className="w-3.5 h-3.5 text-[var(--color-primary)]"
                    aria-hidden="true"
                  />
                  {t(
                    `Blood banks (${state.bloodBankResponses.length})`,
                    `ব্লাড ব্যাংক (${state.bloodBankResponses.length})`
                  )}
                </button>
              </div>

              <span className="text-xs text-[var(--color-muted)]">
                {sourceView === "donors"
                  ? t(
                      "Consenting donors only · 120-day recovery guard enforced",
                      "শুধু সম্মতিপ্রাপ্ত দাতা · ১২০ দিনের সুরক্ষা নীতি কার্যকর"
                    )
                  : t(
                      "Facility counts require clinical screening & cross-matching",
                      "ব্লাড ব্যাংকের ইউনিট ক্লিনিকাল স্ক্রিনিং ও ক্রস-ম্যাচিং সাপেক্ষে"
                    )}
              </span>
            </div>

            {sourceView === "donors" ? (
              <ul className="divide-y divide-[var(--border-default)]">
                {state.bloodDonors.map((donor) => {
                  const inCooldown = isDonorInCooldown(donor);
                  const daysSince = getDonorDaysSinceLastDonation(donor);
                  const remainingDays = getRemainingCooldownDays(donor);
                  const isAvailable =
                    donor.availabilityStatus === "Available for requests" &&
                    !inCooldown;
                  const isMe = user && donor.userId === user.id;

                  return (
                    <li
                      key={donor.id}
                      className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <span
                          className={cn(
                            "w-11 h-11 rounded-[12px] flex items-center justify-center text-sm font-extrabold shrink-0",
                            inCooldown
                              ? "bg-[var(--surface-elevated)] text-[var(--color-muted)]"
                              : "bg-[#C81E3A] text-white"
                          )}
                        >
                          {donor.bloodGroup}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-sm sm:text-base font-bold text-[var(--color-heading)]">
                              {donor.displayName.replace(
                                " (Consenting Voluntary Donor)",
                                ""
                              )}
                              {isMe ? t(" (You)", " (আপনি)") : ""}
                            </h3>
                            <span className="text-xs text-[var(--color-muted)]">
                              · {donor.verificationSource}
                            </span>
                          </div>
                          <p className="text-xs text-[var(--color-muted)] mt-0.5">
                            {donor.generalArea} (~{donor.distanceKm} km) ·{" "}
                            <span className="tabular-nums">
                              {daysSince === null
                                ? t("No recent donation", "সাম্প্রতিক রক্তদান নেই")
                                : t(
                                    `${daysSince}d since last donation`,
                                    `শেষ রক্তদানের ${daysSince} দিন পর`
                                  )}
                            </span>
                          </p>
                          {inCooldown ? (
                            <p className="mt-1 text-xs text-[var(--status-warning-fg)] flex items-center gap-1.5">
                              <Clock
                                className="w-3.5 h-3.5 shrink-0"
                                aria-hidden="true"
                              />
                              {t(
                                `4-month safety lock · ${remainingDays} days remaining (${daysSince ?? 0}/${DONOR_COOLDOWN_DAYS}d)`,
                                `৪-মাসের সুরক্ষা লক · ${remainingDays} দিন বাকি (${daysSince ?? 0}/${DONOR_COOLDOWN_DAYS} দিন)`
                              )}
                            </p>
                          ) : null}
                        </div>
                      </div>

                      <div className="shrink-0 flex items-center gap-2">
                        {isMe ? (
                          <SecondaryButton
                            size="sm"
                            onClick={() => {
                              setInspectedDonorId(donor.id);
                              setTab("safety");
                            }}
                          >
                            {t("Manage donor profile", "দাতা প্রোফাইল পরিচালনা")}
                          </SecondaryButton>
                        ) : isAvailable ? (
                          <PrimaryButton
                            size="sm"
                            onClick={() => {
                              selectActiveBloodDonor(donor.id);
                              setTab("connect");
                            }}
                          >
                            <MessageSquareLock
                              className="w-4 h-4"
                              aria-hidden="true"
                            />
                            {t("Private chat", "প্রাইভেট চ্যাট")}
                          </PrimaryButton>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setInspectedDonorId(donor.id);
                              setTab("safety");
                            }}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[var(--status-warning-bg)] text-[var(--status-warning-fg)] border border-[var(--status-warning-border)] hover:opacity-90 transition-opacity"
                          >
                            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                            {inCooldown
                              ? t(
                                  `Cooldown (${remainingDays}d left)`,
                                  `কুলডাউন (${remainingDays} দিন বাকি)`
                                )
                              : donor.availabilityStatus}
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <ul className="divide-y divide-[var(--border-default)]">
                {state.bloodBankResponses.map((bb) => (
                  <li
                    key={bb.id}
                    className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-base font-bold text-[var(--color-heading)]">
                          {bb.facilityName}
                        </h3>
                        <StatusBadge tone="info">{bb.updateMethod}</StatusBadge>
                      </div>
                      <p className="text-xs text-[var(--color-muted)]">
                        {bb.area} · {bb.component} ({bb.bloodGroup})
                      </p>
                      <p className="text-xs text-[var(--color-body)]">
                        {bb.screeningNotice}
                      </p>
                    </div>
                    <div className="sm:text-right shrink-0">
                      <p className="text-lg font-extrabold text-[var(--color-heading)] tabular-nums">
                        {bb.reportedUnits}{" "}
                        {t(bb.reportedUnits === 1 ? "unit" : "units", "ব্যাগ")}
                      </p>
                      <p className="text-[11px] text-[var(--color-muted)]">
                        {t("Reported available", "রিপোর্টকৃত মজুত")}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      ) : tab === "safety" ? (
        /* TAB 2: 4-MONTH (120-DAY) DONOR SAFETY TRACKER + OPT-IN DONOR PORTAL */
        <div className="space-y-5 fade-in">
          {/* 120-Day Recovery Health Guard Card */}
          <section className="ss-glass-card rounded-[16px] p-5 sm:p-6 space-y-5">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FB7185]">
                  <Activity className="w-3.5 h-3.5" aria-hidden="true" />
                  {t(
                    "4-Month (120-Day) Donor Recovery Guard",
                    "৪-মাসের (১২০ দিন) দাতা সুস্থতা সুরক্ষা ট্র্যাকার"
                  )}
                </span>
                <h2 className="font-display text-xl sm:text-2xl font-semibold text-[var(--color-heading)]">
                  {t(
                    "Donor Health & Cooldown Safety Tracker",
                    "দাতার স্বাস্থ্য ও কুলডাউন নিরাপত্তা ট্র্যাকার"
                  )}
                </h2>
                <p className="text-xs sm:text-sm text-[var(--color-body)] max-w-2xl">
                  {t(
                    "Automatically locks matching requests for 120 days (4 months) after a verified donation to protect voluntary donors from over-donation. Drag the demo slider below to inspect how matching eligibility flips at day 120.",
                    "যাচাইকৃত রক্তদানের পর ১২০ দিন (৪ মাস) নতুন অনুরোধ স্বয়ংক্রিয়ভাবে বন্ধ থাকে যাতে দাতার স্বাস্থ্য সুরক্ষিত থাকে। নিচের ডেমো স্লাইডার সরিয়ে ১২০ দিনের সীমা পরীক্ষা করুন।"
                  )}
                </p>
              </div>

              {/* Donor Selector for Inspection */}
              <div className="sm:w-64 shrink-0">
                <label
                  htmlFor="safety-donor-select"
                  className="block text-[11px] font-semibold text-[var(--color-muted)] mb-1"
                >
                  {t("Inspect donor profile", "দাতা প্রোফাইল নির্বাচন করুন")}
                </label>
                <select
                  id="safety-donor-select"
                  value={trackedDonor.id}
                  onChange={(e) => setInspectedDonorId(e.target.value)}
                  className="w-full h-10 px-3 rounded-[10px] border border-[var(--border-strong)] text-xs font-semibold"
                >
                  {state.bloodDonors.map((d) => {
                    const isMe = user && d.userId === user.id;
                    return (
                      <option key={d.id} value={d.id}>
                        {d.displayName.replace(
                          " (Consenting Voluntary Donor)",
                          ""
                        )}
                        {isMe ? " (You)" : ""} · {d.bloodGroup} (
                        {getDonorDaysSinceLastDonation(d) ?? "120+"}d)
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            {/* Progress Bar & Status Banner */}
            <div className="ss-recessed rounded-[14px] p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "w-11 h-11 rounded-[12px] flex items-center justify-center text-sm font-extrabold shrink-0",
                      trackedInCooldown
                        ? "bg-[var(--status-warning-bg)] text-[var(--status-warning-fg)] border border-[var(--status-warning-border)]"
                        : "bg-[#C81E3A] text-white"
                    )}
                  >
                    {trackedDonor.bloodGroup}
                  </span>
                  <div>
                    <p className="text-sm sm:text-base font-bold text-[var(--color-heading)]">
                      {trackedDonor.displayName.replace(
                        " (Consenting Voluntary Donor)",
                        ""
                      )}
                    </p>
                    <p className="text-xs text-[var(--color-muted)]">
                      {trackedDonor.generalArea} ·{" "}
                      {trackedDonor.verificationSource}
                    </p>
                  </div>
                </div>

                {trackedInCooldown ? (
                  <StatusBadge tone="warning">
                    {t(
                      `Recovery lock · ${trackedRemaining} days remaining`,
                      `সুরক্ষা লক · ${trackedRemaining} দিন বাকি`
                    )}
                  </StatusBadge>
                ) : (
                  <StatusBadge
                    tone="success"
                    icon={
                      <ShieldCheck
                        className="w-3.5 h-3.5 shrink-0"
                        aria-hidden="true"
                      />
                    }
                  >
                    {t(
                      "120-day platform cooldown cleared",
                      "১২০ দিনের প্ল্যাটফর্ম বিরতি সম্পন্ন"
                    )}
                  </StatusBadge>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-[var(--color-body)]">
                    {t("Recovery progress", "সুস্থতার অগ্রগতি")}
                  </span>
                  <span className="tabular-nums text-[var(--color-heading)]">
                    {trackedDays} / {DONOR_COOLDOWN_DAYS}{" "}
                    {t("days", "দিন")} ({trackedPct}%)
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-valuenow={Math.min(trackedDays, DONOR_COOLDOWN_DAYS)}
                  aria-valuemin={0}
                  aria-valuemax={DONOR_COOLDOWN_DAYS}
                  aria-label={t(
                    "120-day donor recovery progress",
                    "১২০ দিনের দাতা সুস্থতার অগ্রগতি"
                  )}
                  className="h-3 w-full rounded-full bg-[var(--surface-elevated)] border border-[var(--border-default)] overflow-hidden"
                >
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-200",
                      trackedInCooldown
                        ? "bg-amber-500"
                        : "bg-[var(--color-primary)]"
                    )}
                    style={{ width: `${trackedPct}%` }}
                  />
                </div>
              </div>

              {/* Interactive Demo Cooldown Slider */}
              <div className="pt-3 border-t border-[var(--border-default)] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="cooldown-sim-slider"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-heading)]"
                  >
                    <SlidersHorizontal
                      className="w-3.5 h-3.5 text-[var(--color-primary)]"
                      aria-hidden="true"
                    />
                    {t(
                      "Demo simulator: Days since last donation",
                      "ডেমো সিমুলেটর: শেষ রক্তদানের পর অতিবাহিত দিন"
                    )}
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { days: 45, label: t("Day 45 (Locked)", "৪৫ দিন (লক)") },
                      {
                        days: 119,
                        label: t("Day 119 (1d left)", "১১৯ দিন (১ দিন বাকি)"),
                      },
                      {
                        days: 120,
                        label: t("Day 120 (Cleared)", "১২০ দিন (মুক্ত)"),
                      },
                    ].map((preset) => (
                      <button
                        key={preset.days}
                        type="button"
                        onClick={() =>
                          simulateDonorCooldownDays(
                            trackedDonor.id,
                            preset.days
                          )
                        }
                        className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[var(--surface-card)] border border-[var(--border-strong)] hover:border-[var(--color-primary)] text-[var(--color-heading)] transition-colors"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <input
                  id="cooldown-sim-slider"
                  type="range"
                  min={0}
                  max={180}
                  step={1}
                  value={Math.min(180, trackedDays)}
                  onChange={(e) =>
                    simulateDonorCooldownDays(
                      trackedDonor.id,
                      Number(e.target.value)
                    )
                  }
                  className="w-full accent-[#C81E3A] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-[var(--color-muted)] tabular-nums">
                  <span>0d</span>
                  <span>60d</span>
                  <span className="font-bold text-[var(--color-heading)]">
                    120d ({t("4-Month Threshold", "৪-মাসের সীমা")})
                  </span>
                  <span>180d</span>
                </div>
              </div>

              {/* Donation History Timeline */}
              <div className="pt-3 border-t border-[var(--border-default)] space-y-2.5">
                <h3 className="text-xs font-bold text-[var(--color-heading)] flex items-center gap-1.5">
                  <CalendarClock
                    className="w-3.5 h-3.5 text-[var(--color-primary)]"
                    aria-hidden="true"
                  />
                  {t(
                    "Recorded donation history",
                    "নিবন্ধিত রক্তদানের ইতিহাস"
                  )}
                </h3>

                {trackedDonor.donationHistory &&
                trackedDonor.donationHistory.length > 0 ? (
                  <ul className="space-y-2">
                    {trackedDonor.donationHistory.map((entry) => (
                      <li
                        key={entry.id}
                        className="flex flex-wrap items-center justify-between gap-2 text-xs rounded-[10px] bg-[var(--surface-card)] border border-[var(--border-default)] px-3 py-2"
                      >
                        <div>
                          <span className="font-semibold text-[var(--color-heading)]">
                            {entry.facility}
                          </span>
                          <span className="text-[var(--color-muted)] ml-2 tabular-nums">
                            {entry.date}
                          </span>
                        </div>
                        <StatusBadge
                          tone={entry.verified ? "success" : "neutral"}
                        >
                          {entry.verified
                            ? t("Facility-verified", "হাসপাতাল যাচাইকৃত")
                            : t("Self-reported", "স্ব-ঘোষিত")}
                        </StatusBadge>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-[var(--color-muted)]">
                    {t(
                      "No recorded donations yet. Hospital-verified donations logged in the Hospital Portal appear here automatically.",
                      "এখনো কোনো রক্তদানের রেকর্ড নেই। হাসপাতাল পোর্টালে যাচাইকৃত রক্তদান স্বয়ংক্রিয়ভাবে এখানে যুক্ত হবে।"
                    )}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* OPT-IN DONOR REGISTRATION OR REGISTERED DONOR DASHBOARD */}
          {!myDonorProfile ? (
            <section className="bg-[var(--surface-card)] rounded-[16px] border border-[var(--border-strong)] p-6 sm:p-7 space-y-6">
              <div className="space-y-2 max-w-2xl">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FB7185]">
                  <UserPlus className="w-4 h-4" aria-hidden="true" />
                  {t(
                    "Opt-In Voluntary Donor Registration",
                    "স্বেচ্ছাসেবী রক্তদাতা নিবন্ধন (ঐচ্ছিক)"
                  )}
                </span>
                <h2 className="font-display text-2xl font-semibold text-[var(--color-heading)]">
                  {t(
                    "Register as a voluntary blood donor",
                    "স্বেচ্ছাসেবী রক্তদাতা হিসেবে নিবন্ধন করুন"
                  )}
                </h2>
                <p className="text-sm text-[var(--color-body)] leading-relaxed">
                  {t(
                    "You are not listed as a donor unless you explicitly opt in. Your exact home address is never shown, phone numbers stay hidden until mutual consent, and you can pause notifications or decline any request without penalty.",
                    "আপনি স্বেচ্ছায় নিবন্ধন না করা পর্যন্ত দাতা হিসেবে তালিকাভুক্ত হবেন না। আপনার সঠিক ঠিকানা কখনো দেখানো হয় না, উভয় পক্ষের সম্মতি ছাড়া ফোন নম্বর গোপন থাকে এবং যেকোনো সময় নোটিফিকেশন বিরতি দিতে পারবেন।"
                  )}
                </p>
              </div>

              <form onSubmit={handleRegisterDonor} className="space-y-5 max-w-xl">
                <div>
                  <span className="block text-sm font-semibold text-[var(--color-heading)] mb-2">
                    {t("Your blood group", "আপনার রক্তের গ্রুপ")}
                  </span>
                  <div className="grid grid-cols-4 gap-2">
                    {BLOOD_GROUPS.map((bg) => (
                      <button
                        key={bg}
                        type="button"
                        aria-pressed={donorBloodGroup === bg}
                        onClick={() => setDonorBloodGroup(bg)}
                        className={cn(
                          "h-10 rounded-[10px] text-sm font-bold border transition-colors",
                          donorBloodGroup === bg
                            ? "bg-[#C81E3A] text-white border-[#C81E3A]"
                            : "bg-[var(--surface-elevated)] text-[var(--color-heading)] border-[var(--border-strong)]"
                        )}
                      >
                        {bg}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    id="dnr-ver-src"
                    label={t("Blood group record type", "রক্তের গ্রুপের ধরন")}
                  >
                    <select
                      id="dnr-ver-src"
                      value={donorVerification}
                      onChange={(e) =>
                        setDonorVerification(
                          e.target.value as
                            | "Self-reported"
                            | "Facility-verified"
                        )
                      }
                      className="w-full h-11 px-3 rounded-[10px] border border-[var(--border-strong)] text-sm"
                    >
                      <option value="Self-reported">
                        {t("Self-reported", "স্ব-ঘোষিত")}
                      </option>
                      <option value="Facility-verified">
                        {t("Have lab / facility proof", "ল্যাব / হাসপাতাল প্রমাণ আছে")}
                      </option>
                    </select>
                  </FormField>

                  <FormField
                    id="dnr-area"
                    label={t(
                      "General area (Approximate only)",
                      "সাধারণ এলাকা (শুধু আনুমানিক)"
                    )}
                    hint={t(
                      "Never enter your exact house or flat address.",
                      "কখনো আপনার সঠিক বাসা বা ফ্ল্যাটের ঠিকানা দেবেন না।"
                    )}
                  >
                    <input
                      id="dnr-area"
                      type="text"
                      required
                      value={donorArea}
                      onChange={(e) => setDonorArea(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-[10px] border border-[var(--border-strong)] text-sm"
                    />
                  </FormField>

                  <FormField
                    id="dnr-phone"
                    label={t(
                      "Mobile number (Hidden by default)",
                      "মোবাইল নম্বর (ডিফল্টভাবে গোপন)"
                    )}
                    hint={t(
                      "Revealed only after mutual explicit consent.",
                      "উভয় পক্ষের সম্মতির পরেই কেবল দেখা যাবে।"
                    )}
                  >
                    <input
                      id="dnr-phone"
                      type="tel"
                      value={donorPhone}
                      onChange={(e) => setDonorPhone(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-[10px] border border-[var(--border-strong)] text-sm"
                    />
                  </FormField>

                  <FormField
                    id="dnr-last-date"
                    label={t(
                      "Last donation date (Optional)",
                      "শেষ রক্তদানের তারিখ (ঐচ্ছিক)"
                    )}
                    hint={t(
                      "For medical staff review — never auto-clears eligibility.",
                      "চিকিৎসকদের পর্যালোচনার জন্য — স্বয়ংক্রিয় মেডিকেল ছাড়পত্র নয়।"
                    )}
                  >
                    <input
                      id="dnr-last-date"
                      type="date"
                      value={donorLastDate}
                      onChange={(e) => setDonorLastDate(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-[10px] border border-[var(--border-strong)] text-sm"
                    />
                  </FormField>
                </div>

                <div className="space-y-3 rounded-[12px] bg-[var(--surface-elevated)] border border-[var(--border-default)] p-4 text-xs sm:text-sm">
                  <label className="flex items-start gap-2.5 cursor-pointer text-[var(--color-heading)]">
                    <input
                      type="checkbox"
                      checked={consentNotifications}
                      onChange={(e) => setConsentNotifications(e.target.checked)}
                      className="w-4 h-4 mt-0.5 accent-[#C81E3A] shrink-0"
                    />
                    <span>
                      {t(
                        "I explicitly consent to receive notifications for nearby matching blood requests and understand I can pause or opt out anytime.",
                        "আমি কাছাকাছি সামঞ্জস্যপূর্ণ রক্তের অনুরোধের নোটিফিকেশন পেতে সম্মতি দিচ্ছি এবং যেকোনো সময় বিরতি বা বাতিল করার অধিকার রাখি।"
                      )}
                    </span>
                  </label>

                  <label className="flex items-start gap-2.5 cursor-pointer text-[var(--color-heading)]">
                    <input
                      type="checkbox"
                      checked={voluntaryPledge}
                      onChange={(e) => setVoluntaryPledge(e.target.checked)}
                      className="w-4 h-4 mt-0.5 accent-[#C81E3A] shrink-0"
                    />
                    <span>
                      {t(
                        "I understand blood donation through ShebaSetu is strictly voluntary and non-remunerated, and medical eligibility is decided solely by authorized donation-centre professionals.",
                        "আমি জানি সেবাসেতু-র মাধ্যমে রক্তদান সম্পূর্ণ স্বেচ্ছামূলক ও অবাণিজ্যিক, এবং চূড়ান্ত চিকিৎসা যোগ্যতা কেবল অনুমোদিত রক্তদান কেন্দ্রের চিকিৎসকরাই নির্ধারণ করেন।"
                      )}
                    </span>
                  </label>
                </div>

                {donorFormError ? (
                  <p
                    role="alert"
                    className="text-xs font-semibold text-[var(--status-danger-fg)]"
                  >
                    {donorFormError}
                  </p>
                ) : null}

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-[11px] text-sm font-semibold text-white bg-[#C81E3A] hover:bg-[#A61730] transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  {t(
                    "Complete Voluntary Donor Registration",
                    "স্বেচ্ছাসেবী দাতা নিবন্ধন সম্পন্ন করুন"
                  )}
                </button>
              </form>
            </section>
          ) : (
            <section className="bg-[var(--surface-card)] rounded-[16px] border border-[var(--border-default)] p-5 sm:p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <span className="w-13 h-13 rounded-[14px] bg-[#C81E3A] text-white text-xl font-extrabold flex items-center justify-center shrink-0">
                    {myDonorProfile.bloodGroup}
                  </span>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-lg font-bold text-[var(--color-heading)]">
                        {myDonorProfile.displayName}
                      </h2>
                      <StatusBadge
                        tone={
                          isDonorInCooldown(myDonorProfile)
                            ? "warning"
                            : myDonorProfile.availabilityStatus ===
                              "Available for requests"
                            ? "success"
                            : "neutral"
                        }
                      >
                        {isDonorInCooldown(myDonorProfile)
                          ? t(
                              `Cooldown (${getRemainingCooldownDays(myDonorProfile)}d left)`,
                              `কুলডাউন (${getRemainingCooldownDays(myDonorProfile)} দিন বাকি)`
                            )
                          : myDonorProfile.availabilityStatus}
                      </StatusBadge>
                    </div>
                    <p className="text-xs text-[var(--color-muted)] mt-0.5">
                      {myDonorProfile.generalArea} ·{" "}
                      {myDonorProfile.verificationSource}
                    </p>
                  </div>
                </div>

                {!isDonorInCooldown(myDonorProfile) ? (
                  <div className="sm:w-56">
                    <label htmlFor="my-donor-availability" className="sr-only">
                      {t("Donor availability status", "দাতার প্রাপ্যতা স্ট্যাটাস")}
                    </label>
                    <select
                      id="my-donor-availability"
                      value={myDonorProfile.availabilityStatus}
                      onChange={(e) =>
                        updateDonorAvailability(
                          myDonorProfile.id,
                          e.target.value as BloodDonor["availabilityStatus"]
                        )
                      }
                      className="w-full h-10 px-3 rounded-[10px] border border-[var(--border-strong)] text-xs font-semibold"
                    >
                      <option value="Available for requests">
                        {t("Available for requests", "অনুরোধের জন্য প্রস্তুত")}
                      </option>
                      <option value="Temporarily unavailable">
                        {t("Temporarily unavailable", "সাময়িকভাবে অনুপলব্ধ")}
                      </option>
                      <option value="Taking a break">
                        {t("Taking a break", "বিরতিতে আছি")}
                      </option>
                      <option value="Inactive">
                        {t("Inactive", "নিষ্ক্রিয়")}
                      </option>
                    </select>
                  </div>
                ) : null}
              </div>

              {isDonorInCooldown(myDonorProfile) ? (
                <div className="rounded-[12px] bg-[var(--status-warning-bg)] border border-[var(--status-warning-border)] p-4 text-xs text-[var(--status-warning-fg)] leading-relaxed">
                  <strong>
                    {t(
                      `4-month (120-day) recovery cooldown active — ${getRemainingCooldownDays(myDonorProfile)} days remaining.`,
                      `৪-মাসের (১২০ দিন) সুরক্ষা বিরতি চালু — ${getRemainingCooldownDays(myDonorProfile)} দিন বাকি।`
                    )}
                  </strong>{" "}
                  {t(
                    "This proposed 4-month cooldown is a platform safeguard subject to clinical validation; authorized medical staff determine final eligibility after cooldown ends.",
                    "এই ৪-মাসের বিরতি একটি প্ল্যাটফর্ম সুরক্ষা নীতি; বিরতি শেষে চূড়ান্ত চিকিৎসা যোগ্যতা অনুমোদিত চিকিৎসকরাই নির্ধারণ করবেন।"
                  )}
                </div>
              ) : !declinedDemoRequest &&
                myDonorProfile.availabilityStatus ===
                  "Available for requests" ? (
                <div className="rounded-[14px] bg-[var(--surface-elevated)] border border-[var(--border-strong)] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-xs font-bold text-[#FB7185]">
                      {t(
                        `Nearby matching request (${req.referenceCode})`,
                        `কাছাকাছি সামঞ্জস্যপূর্ণ অনুরোধ (${req.referenceCode})`
                      )}
                    </span>
                    <StatusBadge tone={isVerified ? "success" : "warning"}>
                      {req.verificationStatus}
                    </StatusBadge>
                  </div>
                  <p className="text-sm font-bold text-[var(--color-heading)]">
                    {req.unitsRequired}{" "}
                    {t("units of", "ব্যাগ")} {req.bloodGroup} ({req.component}) —{" "}
                    {req.hospitalName}
                  </p>
                  <p className="text-xs text-[var(--color-muted)]">
                    {t(
                      "Offering to help opens Private Connect chat without exposing your phone number. Declining carries zero penalty.",
                      "সাহায্যের আগ্রহ জানালে আপনার ফোন নম্বর গোপন রেখে প্রাইভেট কানেক্ট চ্যাট চালু হবে। প্রত্যাখ্যান করলে কোনো জরিমানা নেই।"
                    )}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <PrimaryButton
                      size="sm"
                      onClick={() => {
                        donorRespondToRequest(myDonorProfile.id, true);
                        setTab("connect");
                      }}
                    >
                      {t(
                        "Offer to help (Open Private Chat)",
                        "সাহায্য করতে চাই (প্রাইভেট চ্যাট)"
                      )}
                    </PrimaryButton>
                    <SecondaryButton
                      size="sm"
                      onClick={() => {
                        donorRespondToRequest(myDonorProfile.id, false);
                        setDeclinedDemoRequest(true);
                      }}
                    >
                      {t("Decline (No penalty)", "প্রত্যাখ্যান (জরিমানা নেই)")}
                    </SecondaryButton>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[var(--color-muted)]">
                  {t(
                    "No active notification prompts right now. You can update your availability status above at any time.",
                    "এই মুহূর্তে কোনো সক্রিয় অনুরোধ নেই। আপনি যেকোনো সময় উপরে আপনার স্ট্যাটাস পরিবর্তন করতে পারবেন।"
                  )}
                </p>
              )}
            </section>
          )}
        </div>
      ) : (
        /* TAB 3: PRIVATE CONNECT CHAT */
        <section className="bg-[var(--surface-card)] rounded-[16px] border border-[var(--border-default)] overflow-hidden fade-in">
          <div className="px-5 py-4 border-b border-[var(--border-default)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-[11px] bg-[#C81E3A] text-white font-extrabold text-sm flex items-center justify-center">
                {activeChatDonor.bloodGroup}
              </span>
              <div>
                <h2 className="text-base font-bold text-[var(--color-heading)]">
                  {activeChatDonor.displayName.replace(
                    " (Consenting Voluntary Donor)",
                    ""
                  )}
                </h2>
                <p className="text-xs text-[var(--color-muted)]">
                  {t("Request", "অনুরোধ")} {req.referenceCode} ·{" "}
                  {t("Private Connect", "প্রাইভেট কানেক্ট")}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setReportOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-muted)] hover:text-[#FB7185] px-2.5 py-1.5 rounded-lg"
            >
              <Flag className="w-3.5 h-3.5" aria-hidden="true" />
              {t("Report / Block", "রিপোর্ট / ব্লক")}
            </button>
          </div>

          <div className="px-5 py-3.5 bg-[var(--surface-tinted)] border-b border-[var(--border-default)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm">
              {mutualPhoneConsent ? (
                <Phone
                  className="w-4 h-4 text-[var(--status-success-fg)] shrink-0"
                  aria-hidden="true"
                />
              ) : (
                <Lock
                  className="w-4 h-4 text-[var(--color-primary)] shrink-0"
                  aria-hidden="true"
                />
              )}
              <div>
                <p className="font-semibold text-[var(--color-heading)]">
                  {mutualPhoneConsent
                    ? t(
                        `Phone shared: ${activeChatDonor.revealedPhone}`,
                        `ফোন নম্বর দৃশ্যমান: ${activeChatDonor.revealedPhone}`
                      )
                    : t(
                        `Phone hidden (${activeChatDonor.maskedPhone})`,
                        `ফোন নম্বর গোপন (${activeChatDonor.maskedPhone})`
                      )}
                </p>
                <p className="text-xs text-[var(--color-muted)]">
                  {mutualPhoneConsent
                    ? t(
                        "Mutual explicit consent active.",
                        "উভয় পক্ষের সম্মতি সক্রিয়।"
                      )
                    : t(
                        "Donor opted in — share your number too if you want to call.",
                        "দাতা সম্মতি দিয়েছেন — কল করতে চাইলে আপনিও নম্বর শেয়ার করুন।"
                      )}
                </p>
              </div>
            </div>
            <SecondaryButton size="sm" onClick={toggleRequesterPhoneConsent}>
              {req.requesterConsentToSharePhone
                ? t("Hide phone number", "ফোন নম্বর গোপন করুন")
                : t("Share phone number", "ফোন নম্বর শেয়ার করুন")}
            </SecondaryButton>
          </div>

          <div className="p-5 space-y-3 min-h-[240px] max-h-[360px] overflow-y-auto bg-[var(--surface-elevated)]">
            {req.messages.map((m) => (
              <div
                key={m.id}
                className={cn(
                  "rounded-[14px] px-4 py-3 text-sm max-w-[85%]",
                  m.sender === "system"
                    ? "mx-auto max-w-full bg-[var(--surface-card)] border border-[var(--border-default)] text-xs text-[var(--color-muted)] text-center"
                    : m.sender === "requester"
                    ? "ml-auto bg-[var(--color-primary)] text-white"
                    : "mr-auto bg-[var(--surface-card)] border border-[var(--border-default)] text-[var(--color-heading)]"
                )}
              >
                {m.sender !== "system" ? (
                  <p
                    className={cn(
                      "text-[11px] font-semibold mb-1",
                      m.sender === "requester"
                        ? "text-white/80"
                        : "text-[var(--color-muted)]"
                    )}
                  >
                    {m.senderLabel} · {formatDateTime(m.timestamp)}
                  </p>
                ) : null}
                <p className="leading-relaxed">{m.text}</p>
              </div>
            ))}
          </div>

          <div className="p-4 border-t border-[var(--border-default)] space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {QUICK_REPLIES.map((qr) => {
                const label = t(qr.en, qr.bn);
                return (
                  <button
                    key={qr.en}
                    type="button"
                    onClick={() => sendPrivateConnectMessage(label)}
                    className="px-2.5 py-1 rounded-full text-xs font-medium bg-[var(--surface-elevated)] hover:bg-[var(--surface-tinted)] text-[var(--color-heading)] border border-[var(--border-default)] transition-colors"
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!draftMsg.trim()) return;
                sendPrivateConnectMessage(draftMsg);
                setDraftMsg("");
              }}
              className="flex gap-2"
            >
              <label htmlFor="patient-blood-chat" className="sr-only">
                {t("Send coordination message", "সমন্বয় বার্তা পাঠান")}
              </label>
              <input
                id="patient-blood-chat"
                type="text"
                value={draftMsg}
                onChange={(e) => setDraftMsg(e.target.value)}
                placeholder={t(
                  "Write a coordination message…",
                  "সমন্বয়ের জন্য বার্তা লিখুন…"
                )}
                className="flex-1 h-11 px-3.5 rounded-[11px] border border-[var(--border-strong)] text-sm"
              />
              <PrimaryButton type="submit">
                <Send className="w-4 h-4" aria-hidden="true" />
                {t("Send", "পাঠান")}
              </PrimaryButton>
            </form>
          </div>
        </section>
      )}

      <p className="text-xs text-[var(--color-muted)] flex items-start gap-2">
        <ShieldAlert
          className="w-4 h-4 shrink-0 mt-0.5 text-[var(--color-primary)]"
          aria-hidden="true"
        />
        <span>
          {t(
            "Blood group matching and the 4-month (120-day) recovery lock are preliminary coordination safeguards only. Authorized donation-centre staff decide medical eligibility, screening, and transfusion compatibility.",
            "রক্তের গ্রুপ ম্যাচিং এবং ৪-মাসের (১২০ দিন) সুরক্ষা বিরতি কেবল প্রাথমিক সমন্বয় সহায়তা। চূড়ান্ত চিকিৎসা যোগ্যতা, স্ক্রিনিং এবং ট্রান্সফিউশন সামঞ্জস্যতা কেবল অনুমোদিত রক্তদান কেন্দ্রের চিকিৎসকরাই নির্ধারণ করেন।"
          )}
        </span>
      </p>

      {/* New Blood Request Modal */}
      <Modal
        open={newReqOpen}
        onClose={() => setNewReqOpen(false)}
        title={t("Submit a blood request", "রক্তের অনুরোধ জমা দিন")}
        description={t(
          "Starts as 'Verification pending' so coordination can begin while the hospital verifies.",
          "প্রাথমিকভাবে 'যাচাই অপেক্ষমাণ' অবস্থায় শুরু হবে যাতে হাসপাতাল যাচাইয়ের আগেই সমন্বয় শুরু করা যায়।"
        )}
        footer={
          <>
            <SecondaryButton onClick={() => setNewReqOpen(false)}>
              {t("Cancel", "বাতিল")}
            </SecondaryButton>
            <PrimaryButton
              onClick={() => {
                createBloodRequest({
                  bloodGroup: reqBloodGroup,
                  component: reqComponent,
                  unitsRequired: reqUnits,
                  hospitalName: reqHospital,
                  hospitalArea: reqArea,
                });
                setNewReqOpen(false);
                setTab("discovery");
              }}
            >
              {t("Submit request", "অনুরোধ জমা দিন")}
            </PrimaryButton>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <span className="block text-sm font-semibold text-[var(--color-heading)] mb-2">
              {t("Required blood group", "প্রয়োজনীয় রক্তের গ্রুপ")}
            </span>
            <div className="grid grid-cols-4 gap-2">
              {BLOOD_GROUPS.map((bg) => (
                <button
                  key={bg}
                  type="button"
                  aria-pressed={reqBloodGroup === bg}
                  onClick={() => setReqBloodGroup(bg)}
                  className={cn(
                    "h-10 rounded-[10px] text-sm font-bold border transition-colors",
                    reqBloodGroup === bg
                      ? "bg-[#C81E3A] text-white border-[#C81E3A]"
                      : "bg-[var(--surface-elevated)] text-[var(--color-heading)] border-[var(--border-strong)]"
                  )}
                >
                  {bg}
                </button>
              ))}
            </div>
          </div>

          <QuantityStepper
            id="app-blood-units"
            label={t("How many units are needed?", "কত ব্যাগ রক্ত প্রয়োজন?")}
            value={reqUnits}
            onChange={setReqUnits}
            min={1}
            max={6}
          />

          <FormField
            id="app-blood-comp"
            label={t("Blood component", "রক্তের উপাদান")}
          >
            <select
              id="app-blood-comp"
              value={reqComponent}
              onChange={(e) => setReqComponent(e.target.value)}
              className="w-full h-10 px-3 rounded-[10px] border border-[var(--border-strong)] text-sm"
            >
              <option>Packed Red Cells (PRBC)</option>
              <option>Whole Blood</option>
              <option>Platelets</option>
              <option>Fresh Frozen Plasma (FFP)</option>
            </select>
          </FormField>

          <FormField id="app-blood-hosp" label={t("Hospital name", "হাসপাতালের নাম")}>
            <input
              id="app-blood-hosp"
              type="text"
              value={reqHospital}
              onChange={(e) => setReqHospital(e.target.value)}
              className="w-full h-10 px-3 rounded-[10px] border border-[var(--border-strong)] text-sm"
            />
          </FormField>

          <FormField id="app-blood-area" label={t("Area", "এলাকা")}>
            <input
              id="app-blood-area"
              type="text"
              value={reqArea}
              onChange={(e) => setReqArea(e.target.value)}
              className="w-full h-10 px-3 rounded-[10px] border border-[var(--border-strong)] text-sm"
            />
          </FormField>
        </div>
      </Modal>

      <ConfirmDialog
        open={reportOpen}
        title={t(
          "Report or block this conversation?",
          "এই কথোপকথনটি রিপোর্ট বা ব্লক করবেন?"
        )}
        description={t(
          "Either party in Private Connect can block or report abuse while keeping personal contact numbers protected.",
          "প্রাইভেট কানেক্টের যেকোনো পক্ষ ব্যক্তিগত নম্বর গোপন রেখেই অপব্যবহারের বিরুদ্ধে রিপোর্ট বা ব্লক করতে পারবেন।"
        )}
        confirmLabel={t("Submit demo report", "ডেমো রিপোর্ট জমা দিন")}
        cancelLabel={t("Keep open", "খোলা রাখুন")}
        tone="danger"
        onConfirm={() =>
          pushToast(
            t(
              "Simulated safety report logged for Platform Admin review.",
              "প্ল্যাটফর্ম অ্যাডমিন পর্যালোচনার জন্য ডেমো সেফটি রিপোর্ট সংরক্ষিত হয়েছে।"
            ),
            "warning"
          )
        }
        onClose={() => setReportOpen(false)}
      />
    </div>
  );
}

export default function PatientBloodPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-[var(--surface-card)] rounded-[16px] border border-[var(--border-default)] p-6 text-sm text-[var(--color-muted)]">
          Loading ShebaSetu Blood…
        </div>
      }
    >
      <PatientBloodContent />
    </Suspense>
  );
}
