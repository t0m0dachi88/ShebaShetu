"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Flag,
  HeartHandshake,
  Lock,
  MessageSquareLock,
  Phone,
  Send,
  ShieldAlert,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import { DonorSafetyTracker } from "@/components/blood/donor-safety-tracker";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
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
  isDonorInCooldown,
} from "@/lib/business-rules";
import { cn, formatDateTime } from "@/lib/utils";
import type { BloodGroup } from "@/types/shebasetu";

const BLOOD_GROUPS: BloodGroup[] = [
  "O+",
  "A+",
  "B+",
  "AB+",
  "O-",
  "A-",
  "B-",
  "AB-",
];

const QUICK_REPLIES = [
  "We are at the 2nd floor transfusion desk.",
  "Could you come by 10:00 AM for screening?",
  "Thank you — please message when you arrive.",
];

type BloodTab = "discovery" | "safety" | "connect";

function PatientBloodInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const {
    state,
    createBloodRequest,
    selectActiveBloodDonor,
    toggleRequesterPhoneConsent,
    sendPrivateConnectMessage,
    registerUserAsBloodDonor,
    donorRespondToRequest,
    pushToast,
  } = useDemo();
  const { t } = useLanguage();

  const [tab, setTab] = useState<BloodTab>("discovery");
  const [draftMsg, setDraftMsg] = useState("");
  const [reportOpen, setReportOpen] = useState(false);

  /* Inline 5-Column Structured Blood Request Bar State */
  const [reqBloodGroup, setReqBloodGroup] = useState<BloodGroup>(
    state.bloodRequest.bloodGroup
  );
  const [reqComponent, setReqComponent] = useState(
    state.bloodRequest.component
  );
  const [reqUnits, setReqUnits] = useState(state.bloodRequest.unitsRequired);
  const [reqHospital, setReqHospital] = useState(
    state.bloodRequest.hospitalName
  );
  const [reqArea] = useState("Dhanmondi, Dhaka");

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

  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (
      tabParam === "discovery" ||
      tabParam === "safety" ||
      tabParam === "connect"
    ) {
      setTab(tabParam);
    }
    const groupParam = searchParams.get("group") as BloodGroup | null;
    if (groupParam && BLOOD_GROUPS.includes(groupParam)) {
      setReqBloodGroup(groupParam);
    }
  }, [searchParams]);

  const switchTab = (next: BloodTab) => {
    setTab(next);
    router.replace(`/app/blood?tab=${next}`, { scroll: false });
  };

  const req = state.bloodRequest;
  const isVerified = req.verificationStatus === "Hospital-verified";
  const mutualPhoneConsent =
    req.requesterConsentToSharePhone && req.donorConsentToSharePhone;

  const myDonorProfile = user
    ? state.bloodDonors.find((d) => d.userId === user.id) ?? null
    : null;

  const activeChatDonor =
    state.bloodDonors.find((d) => d.id === req.activeDonorId) ??
    state.bloodDonors[0];

  const handleStructuredBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    createBloodRequest({
      bloodGroup: reqBloodGroup,
      component: reqComponent,
      unitsRequired: Math.max(1, Math.min(6, Number(reqUnits) || 1)),
      hospitalName: reqHospital,
      hospitalArea: reqArea,
    });
  };

  const handleRegisterDonor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!consentNotifications || !voluntaryPledge) {
      setDonorFormError(
        "Please confirm both your notification opt-in consent and the voluntary non-remunerated donation pledge."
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

  /* Vertical 5-Milestone State for Private Connect */
  const milestones = [
    {
      label: "1. Submitted & Verification Pending",
      state: "done" as const,
    },
    {
      label: isVerified
        ? "2. Verified by Authorized Hospital Staff"
        : "2. Hospital Verification Pending (Switch to Hospital Role to Verify)",
      state: isVerified ? ("done" as const) : ("active" as const),
    },
    {
      label: "3. Searching Consenting Donors & Blood Banks",
      state: [
        "Searching",
        "Responses received",
        "Coordination underway",
        "Fulfilled",
      ].includes(req.status)
        ? ("done" as const)
        : ("pending" as const),
    },
    {
      label: "4. Responses Received — Coordination Underway",
      state:
        req.status === "Fulfilled"
          ? ("done" as const)
          : req.status === "Coordination underway" ||
            req.status === "Responses received"
          ? ("active" as const)
          : ("pending" as const),
    },
    {
      label: "5. Fulfilled (Confirmed by Hospital / Blood Bank)",
      state: req.status === "Fulfilled" ? ("done" as const) : ("pending" as const),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Module Sub-Navigation Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#C81E3A] dark:text-[#FB7185] flex items-center gap-1.5">
            <HeartHandshake className="w-3.5 h-3.5" aria-hidden="true" />
            {t(
              "ShebaSetu Blood · 100% Free Community Service",
              "সেবাসেতু ব্লাড · ১০০% বিনামূল্যে মানবিক সেবা"
            )}
          </p>
          <h1 className="font-display mt-1 text-2xl sm:text-3xl font-semibold text-[var(--color-heading)]">
            {tab === "discovery"
              ? t(
                  "Dual-Source Blood Discovery & Emergency Request",
                  "যুগপৎ রক্ত অনুসন্ধান ও জরুরি রিকোয়েস্ট"
                )
              : tab === "safety"
              ? t(
                  "Donation Time & 4-Month Frequency Tracker",
                  "রক্তদানের সময় ও ৪-মাস বিরতি সুরক্ষা ট্র্যাকার"
                )
              : t(
                  "Blood Request Tracking & Consent-Based Private Chat",
                  "রিকোয়েস্ট ট্র্যাকিং ও সম্মতিভিত্তিক প্রাইভেট চ্যাট"
                )}
          </h1>
          <p className="mt-1 text-sm text-[var(--color-body)]">
            {tab === "discovery"
              ? t(
                  "Searches consenting voluntary donors and participating blood banks in parallel. Zero fees for donors or seekers.",
                  "স্বেচ্ছাসেবী রক্তদাতা ও ব্লাড ব্যাংকে একসাথে অনুসন্ধান করুন। রক্তদাতা বা গ্রহীতার জন্য কোনো ফি নেই।"
                )
              : tab === "safety"
              ? t(
                  "Tracks donation dates and enforces a 4-month (120-day) recovery window between whole blood donations.",
                  "রক্তদাতার স্বাস্থ্য সুরক্ষায় প্রতিবার রক্তদানের পর ৪ মাস (১২০ দিন) বিরতি স্বয়ংক্রিয়ভাবে নিশ্চিত করে।"
                )
              : t(
                  "Phone numbers stay hidden by default and are revealed only when both donor and requester explicitly consent.",
                  "উভয় পক্ষের স্পষ্ট সম্মতি ছাড়া ফোন নম্বর সর্বদা গোপন থাকে।"
                )}
          </p>
        </div>

        {/* Sub-Module Switcher Pills */}
        <div
          role="tablist"
          aria-label="ShebaSetu Blood views"
          className="inline-flex rounded-[12px] ss-recessed p-1 shrink-0 self-start"
        >
          {(
            [
              {
                id: "discovery",
                labelEn: "Blood Discovery",
                labelBn: "রক্ত অনুসন্ধান",
              },
              {
                id: "safety",
                labelEn: "4-Mo Safety",
                labelBn: "৪-মাস সুরক্ষা",
              },
              {
                id: "connect",
                labelEn: "Private Connect",
                labelBn: "প্রাইভেট চ্যাট",
              },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => switchTab(item.id)}
              className={cn(
                "px-3 py-1.5 rounded-[9px] text-xs font-semibold transition-colors whitespace-nowrap",
                tab === item.id
                  ? "bg-[#C81E3A] text-white shadow-[var(--shadow-xs)]"
                  : "text-[var(--color-heading)] hover:bg-[var(--surface-card)]"
              )}
            >
              {t(item.labelEn, item.labelBn)}
            </button>
          ))}
        </div>
      </div>

      {/* VIEW 1: BLOOD DISCOVERY (5-Column Structured Request Bar + Parallel Donors & Blood Banks) */}
      {tab === "discovery" ? (
        <div className="space-y-5">
          {/* Structured Blood Request Card */}
          <section className="ss-glass-card rounded-[18px] p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm sm:text-base font-bold text-[var(--color-heading)]">
                  {t(
                    "Submit Structured Blood Request",
                    "জরুরি রক্তের রিকোয়েস্ট পাঠান"
                  )}
                </h2>
                <span className="text-xs font-semibold text-[var(--color-muted)] tabular-nums">
                  Active: {req.referenceCode} ({req.bloodGroup})
                </span>
              </div>

              <StatusBadge tone={isVerified ? "success" : "info"}>
                {isVerified
                  ? "Hospital Verified"
                  : "Hospital Verification Supported"}
              </StatusBadge>
            </div>

            <form
              onSubmit={handleStructuredBroadcast}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5"
            >
              <div className="lg:col-span-2">
                <label htmlFor="bld-req-group" className="sr-only">
                  Blood Group
                </label>
                <select
                  id="bld-req-group"
                  value={reqBloodGroup}
                  onChange={(e) =>
                    setReqBloodGroup(e.target.value as BloodGroup)
                  }
                  className="w-full h-11 px-3 rounded-[11px] border border-[var(--border-strong)] text-xs sm:text-sm font-bold"
                >
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>
                      Blood Group: {bg}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-3">
                <label htmlFor="bld-req-comp" className="sr-only">
                  Component
                </label>
                <select
                  id="bld-req-comp"
                  value={reqComponent}
                  onChange={(e) => setReqComponent(e.target.value)}
                  className="w-full h-11 px-3 rounded-[11px] border border-[var(--border-strong)] text-xs sm:text-sm font-semibold"
                >
                  <option value="Packed Red Cells (PRBC)">
                    Packed Red Cells (PRBC)
                  </option>
                  <option value="Whole Blood">Whole Blood</option>
                  <option value="Platelets">Platelets</option>
                  <option value="Fresh Frozen Plasma (FFP)">
                    Fresh Frozen Plasma (FFP)
                  </option>
                </select>
              </div>

              <div className="lg:col-span-4">
                <label htmlFor="bld-req-hosp" className="sr-only">
                  Hospital Name
                </label>
                <input
                  id="bld-req-hosp"
                  type="text"
                  required
                  value={reqHospital}
                  onChange={(e) => setReqHospital(e.target.value)}
                  placeholder="Hospital name (e.g. Dhaka Medical College Hospital)…"
                  className="w-full h-11 px-3.5 rounded-[11px] border border-[var(--border-strong)] text-xs sm:text-sm"
                />
              </div>

              <div className="lg:col-span-1">
                <label htmlFor="bld-req-units" className="sr-only">
                  Units required
                </label>
                <input
                  id="bld-req-units"
                  type="number"
                  min={1}
                  max={6}
                  value={reqUnits}
                  onChange={(e) => setReqUnits(Number(e.target.value) || 1)}
                  aria-label="Units required"
                  className="w-full h-11 px-3 rounded-[11px] border border-[var(--border-strong)] text-sm font-bold text-center tabular-nums"
                />
              </div>

              <div className="lg:col-span-2">
                <button
                  type="submit"
                  className="w-full h-11 px-4 rounded-[11px] text-xs font-bold text-white bg-[#C81E3A] hover:bg-[#A61730] transition-colors"
                >
                  {t("Search & Broadcast", "খুঁজুন ও পাঠান")}
                </button>
              </div>
            </form>
          </section>

          {/* Side-by-Side 2-Column Parallel Discovery Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
            {/* Column 1: Consenting Voluntary Donors Nearby */}
            <section className="ss-glass-card rounded-[18px] p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm sm:text-base font-bold text-[var(--color-heading)]">
                  1. Consenting Voluntary Donors Nearby
                </h2>
                <span className="text-[11px] font-medium text-[var(--color-muted)]">
                  Approximate area only
                </span>
              </div>

              <ul className="space-y-3">
                {state.bloodDonors.map((donor) => {
                  const days = getDonorDaysSinceLastDonation(donor);
                  const inCooldown = isDonorInCooldown(donor);
                  const isAvailable =
                    donor.availabilityStatus === "Available for requests" &&
                    !inCooldown;
                  const isMe = Boolean(user && donor.userId === user.id);
                  const cleanName = donor.displayName.replace(
                    " (Consenting Voluntary Donor)",
                    ""
                  );

                  return (
                    <li
                      key={donor.id}
                      className="ss-recessed rounded-[14px] p-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-[var(--color-heading)]">
                            {cleanName} ({donor.bloodGroup})
                            {isMe ? " · You" : ""}
                          </span>

                          {inCooldown ? (
                            <StatusBadge tone="warning">
                              4-Mo Cooldown ({days ?? 0}/{DONOR_COOLDOWN_DAYS}d)
                            </StatusBadge>
                          ) : (
                            <StatusBadge tone="success">
                              4-Mo Clear ({days ?? 130}d)
                            </StatusBadge>
                          )}
                        </div>

                        <p className="text-xs text-[var(--color-muted)]">
                          {donor.generalArea.replace(/\s*\(Approximate\)/, "")}{" "}
                          (~{donor.distanceKm} km) · {donor.verificationSource}
                        </p>
                      </div>

                      <div className="shrink-0">
                        {inCooldown || !isAvailable ? (
                          <button
                            type="button"
                            disabled
                            title="Protected by 4-month (120-day) donor recovery window"
                            className="h-9 px-3.5 rounded-[10px] text-xs font-semibold bg-[var(--neutral-200)] text-[var(--color-muted)] cursor-not-allowed"
                          >
                            {inCooldown ? "Protected" : "Unavailable"}
                          </button>
                        ) : isMe ? (
                          <SecondaryButton
                            size="sm"
                            onClick={() => switchTab("safety")}
                          >
                            My Profile
                          </SecondaryButton>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              selectActiveBloodDonor(donor.id);
                              switchTab("connect");
                            }}
                            className="h-9 px-3.5 rounded-[10px] text-xs font-bold text-white bg-[#C81E3A] hover:bg-[#A61730] transition-colors"
                          >
                            Connect
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>

            {/* Column 2: Participating Blood Banks */}
            <section className="ss-glass-card rounded-[18px] p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm sm:text-base font-bold text-[var(--color-heading)]">
                  2. Participating Blood Banks
                </h2>
                <span className="text-[11px] font-medium text-[var(--color-muted)]">
                  Facility screening required
                </span>
              </div>

              <ul className="space-y-3">
                {state.bloodBankResponses.map((bb) => (
                  <li
                    key={bb.id}
                    className="ss-recessed rounded-[14px] p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-bold text-[var(--color-heading)]">
                          {bb.facilityName.replace(/\s*\(Demo Facility\)/, "")}
                        </h3>
                        <StatusBadge tone="info">{bb.updateMethod}</StatusBadge>
                      </div>
                      <p className="text-xs font-semibold text-[#C81E3A] dark:text-[#FB7185]">
                        {bb.bloodGroup} · {bb.component}
                      </p>
                      <p className="text-xs text-[var(--color-muted)]">
                        {bb.updateMethod === "Digital update"
                          ? `Reported Available (${bb.reportedUnits} units)`
                          : `Manual Confirmation (${bb.reportedUnits} unit)`}{" "}
                        · {bb.area.replace(/\s*\(Illustrative\)/, "")}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        pushToast(
                          `Sent preliminary unit inquiry to ${bb.facilityName} for ${req.referenceCode}. Mandatory cross-matching applies at facility.`,
                          "info"
                        )
                      }
                      className="h-9 px-3.5 rounded-[10px] text-xs font-semibold border border-[#C81E3A]/40 bg-[#C81E3A]/10 text-[#C81E3A] dark:text-[#FB7185] hover:bg-[#C81E3A] hover:text-white transition-colors shrink-0"
                    >
                      Request
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      ) : tab === "safety" ? (
        /* VIEW 2: 4-MONTH (120-DAY) DONOR SAFETY TRACKER + OPT-IN REGISTRATION */
        <div className="space-y-6">
          <DonorSafetyTracker
            myDonorProfile={myDonorProfile}
            onOpenConnect={(donorId) => {
              selectActiveBloodDonor(donorId);
              switchTab("connect");
            }}
          />

          {/* Preserve Full Opt-In Voluntary Donor Registration / Active Request Prompt */}
          {!myDonorProfile ? (
            <section className="ss-glass-card rounded-[20px] p-6 sm:p-7 space-y-6">
              <div className="space-y-1.5 max-w-2xl">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C81E3A] dark:text-[#FB7185]">
                  <UserPlus className="w-4 h-4" aria-hidden="true" />
                  Opt-In Voluntary Donor Registration
                </span>
                <h2 className="font-display text-xl sm:text-2xl font-semibold text-[var(--color-heading)]">
                  Register yourself as a voluntary blood donor
                </h2>
                <p className="text-xs sm:text-sm text-[var(--color-body)] leading-relaxed">
                  Patients are never listed as donors unless they explicitly opt
                  in. Exact home addresses are never collected, phone numbers
                  stay hidden until mutual consent, and the 120-day cooldown
                  protects your health automatically.
                </p>
              </div>

              <form
                onSubmit={handleRegisterDonor}
                className="space-y-5 max-w-2xl"
              >
                <div>
                  <span className="block text-sm font-semibold text-[var(--color-heading)] mb-2">
                    Your blood group
                  </span>
                  <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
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
                            : "ss-recessed text-[var(--color-heading)]"
                        )}
                      >
                        {bg}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField id="dnr-ver-src" label="Blood group record type">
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
                      <option value="Self-reported">Self-reported</option>
                      <option value="Facility-verified">
                        Have lab / facility proof
                      </option>
                    </select>
                  </FormField>

                  <FormField
                    id="dnr-area"
                    label="General area (Approximate only)"
                    hint="Never enter your exact house or flat address."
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
                    label="Mobile number (Hidden by default)"
                    hint="Revealed only after mutual explicit consent."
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
                    label="Last donation date (Optional)"
                    hint="Used to calculate your 4-month (120-day) recovery window."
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

                <div className="space-y-3 ss-recessed rounded-[12px] p-4 text-xs sm:text-sm">
                  <label className="flex items-start gap-2.5 cursor-pointer text-[var(--color-heading)]">
                    <input
                      type="checkbox"
                      checked={consentNotifications}
                      onChange={(e) =>
                        setConsentNotifications(e.target.checked)
                      }
                      className="w-4 h-4 mt-0.5 accent-[#C81E3A] shrink-0"
                    />
                    <span>
                      I explicitly consent to receive notifications for nearby
                      matching blood requests and understand I can pause or opt
                      out anytime.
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
                      I understand blood donation through ShebaSetu is strictly
                      voluntary and non-remunerated, and medical eligibility is
                      decided solely by authorized donation-centre
                      professionals.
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
                  Complete Voluntary Donor Registration
                </button>
              </form>
            </section>
          ) : !declinedDemoRequest && !isDonorInCooldown(myDonorProfile) ? (
            <section className="ss-glass-card rounded-[18px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-[#C81E3A] dark:text-[#FB7185]">
                    Matching Nearby Request ({req.referenceCode})
                  </span>
                  <StatusBadge tone={isVerified ? "success" : "warning"}>
                    {req.verificationStatus}
                  </StatusBadge>
                </div>
                <p className="text-sm font-bold text-[var(--color-heading)]">
                  {req.unitsRequired} units of {req.bloodGroup} ({req.component})
                  at {req.hospitalName}
                </p>
                <p className="text-xs text-[var(--color-muted)]">
                  Offering to help opens Private Connect without exposing your
                  phone number. Declining carries zero penalty.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <PrimaryButton
                  size="sm"
                  onClick={() => {
                    donorRespondToRequest(myDonorProfile.id, true);
                    switchTab("connect");
                  }}
                >
                  Offer to help
                </PrimaryButton>
                <SecondaryButton
                  size="sm"
                  onClick={() => {
                    donorRespondToRequest(myDonorProfile.id, false);
                    setDeclinedDemoRequest(true);
                  }}
                >
                  Decline (No penalty)
                </SecondaryButton>
              </div>
            </section>
          ) : null}
        </div>
      ) : (
        /* VIEW 3: PRIVATE CONNECT (5-Step Vertical Milestone Tracker + Mutual-Consent Chat) */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column: 5-Milestone Vertical Request Tracker */}
          <section className="lg:col-span-5 ss-glass-card rounded-[20px] p-5 sm:p-6 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <span className="text-xs font-bold text-[#C81E3A] dark:text-[#FB7185] tabular-nums">
                  Request #{req.referenceCode}
                </span>
                <h2 className="text-lg font-bold text-[var(--color-heading)]">
                  {req.unitsRequired} Unit{req.unitsRequired === 1 ? "" : "s"}{" "}
                  {req.bloodGroup} {req.component}
                </h2>
                <p className="text-xs text-[var(--color-muted)]">
                  {req.hospitalName}
                </p>
              </div>

              <StatusBadge tone={isVerified ? "success" : "warning"}>
                {isVerified ? "Hospital Verified" : "Verification Pending"}
              </StatusBadge>
            </div>

            <ol
              aria-label="5-step blood request milestones"
              className="space-y-3 pt-2 border-t border-[var(--border-default)]"
            >
              {milestones.map((m) => (
                <li key={m.label} className="flex items-start gap-2.5 text-xs sm:text-sm">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "w-2.5 h-2.5 rounded-full mt-1.5 shrink-0",
                      m.state === "done"
                        ? "bg-[var(--status-success-fg)]"
                        : m.state === "active"
                        ? "bg-[var(--color-primary)] ring-4 ring-[var(--color-primary)]/20"
                        : "bg-[var(--border-strong)]"
                    )}
                  />
                  <span
                    className={cn(
                      m.state === "done"
                        ? "text-[var(--status-success-fg)] font-medium"
                        : m.state === "active"
                        ? "text-[var(--color-primary)] font-bold"
                        : "text-[var(--color-muted)]"
                    )}
                  >
                    {m.label}
                  </span>
                </li>
              ))}
            </ol>

            <div className="pt-3 border-t border-[var(--border-default)] space-y-2">
              <label
                htmlFor="connect-donor-switch"
                className="block text-xs font-semibold text-[var(--color-muted)]"
              >
                Active donor thread:
              </label>
              <select
                id="connect-donor-switch"
                value={activeChatDonor.id}
                onChange={(e) => selectActiveBloodDonor(e.target.value)}
                className="w-full h-10 px-3 rounded-[10px] border border-[var(--border-strong)] text-xs font-semibold"
              >
                {state.bloodDonors
                  .filter((d) => !isDonorInCooldown(d))
                  .map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.displayName.replace(
                        " (Consenting Voluntary Donor)",
                        ""
                      )}{" "}
                      ({d.bloodGroup})
                    </option>
                  ))}
              </select>
            </div>
          </section>

          {/* Right Column: Consent-Based Private Chat */}
          <section className="lg:col-span-7 ss-glass-card rounded-[20px] overflow-hidden">
            <div className="px-5 py-4 border-b border-[var(--border-default)] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[var(--color-heading)] flex items-center gap-2">
                  <MessageSquareLock
                    className="w-4 h-4 text-[var(--color-primary)]"
                    aria-hidden="true"
                  />
                  Private Chat with Donor (
                  {activeChatDonor.displayName.replace(
                    " (Consenting Voluntary Donor)",
                    ""
                  )}
                  )
                </h2>
                <p
                  className={cn(
                    "text-xs mt-0.5 font-medium",
                    mutualPhoneConsent
                      ? "text-[var(--status-success-fg)]"
                      : "text-[var(--status-warning-fg)]"
                  )}
                >
                  {mutualPhoneConsent ? (
                    <span className="inline-flex items-center gap-1">
                      <Phone className="w-3 h-3" aria-hidden="true" />
                      Mutual consent active · {activeChatDonor.revealedPhone}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1">
                      <Lock className="w-3 h-3" aria-hidden="true" />
                      Phone numbers hidden until mutual consent (
                      {activeChatDonor.maskedPhone})
                    </span>
                  )}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleRequesterPhoneConsent}
                  className="h-9 px-3 rounded-[10px] text-xs font-semibold border border-[#C81E3A]/40 bg-[#C81E3A]/10 text-[#C81E3A] dark:text-[#FB7185] hover:bg-[#C81E3A] hover:text-white transition-colors"
                >
                  {req.requesterConsentToSharePhone
                    ? "Withdraw Phone Consent"
                    : "Consent to Share Phone"}
                </button>

                <button
                  type="button"
                  onClick={() => setReportOpen(true)}
                  aria-label="Report or block conversation"
                  title="Report or block conversation"
                  className="p-2 rounded-[10px] text-[var(--color-muted)] hover:text-[var(--status-danger-fg)] hover:bg-[var(--surface-elevated)]"
                >
                  <Flag className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="p-4 sm:p-5 space-y-3 h-64 overflow-y-auto ss-recessed border-x-0 border-y-0">
              {req.messages.map((m) => (
                <div
                  key={m.id}
                  className={cn(
                    "rounded-[13px] px-3.5 py-2.5 text-xs sm:text-sm max-w-[85%]",
                    m.sender === "system"
                      ? "mx-auto max-w-full bg-[var(--surface-card)] border border-[var(--border-default)] text-xs text-[var(--color-muted)] text-center"
                      : m.sender === "requester"
                      ? "ml-auto bg-[var(--surface-tinted)] border border-[var(--color-primary)]/35 text-[var(--color-heading)]"
                      : "mr-auto bg-[var(--surface-card)] border border-[var(--border-default)] text-[var(--color-heading)]"
                  )}
                >
                  {m.sender !== "system" ? (
                    <p className="text-[11px] font-semibold text-[var(--color-muted)] mb-1">
                      {m.senderLabel} · {formatDateTime(m.timestamp)}
                    </p>
                  ) : null}
                  <p className="leading-relaxed">{m.text}</p>
                </div>
              ))}
            </div>

            <div className="p-4 border-t border-[var(--border-default)] space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {QUICK_REPLIES.map((qr) => (
                  <button
                    key={qr}
                    type="button"
                    onClick={() => sendPrivateConnectMessage(qr)}
                    className="px-2.5 py-1 rounded-full text-xs font-medium ss-recessed hover:bg-[var(--surface-tinted)] text-[var(--color-heading)] transition-colors"
                  >
                    {qr}
                  </button>
                ))}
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
                  Send coordination message
                </label>
                <input
                  id="patient-blood-chat"
                  type="text"
                  value={draftMsg}
                  onChange={(e) => setDraftMsg(e.target.value)}
                  placeholder={t(
                    "Type coordination message…",
                    "সমন্বয় বার্তা লিখুন…"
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
        </div>
      )}

      <p className="text-xs text-[var(--color-muted)] flex items-start gap-2">
        <ShieldAlert
          className="w-4 h-4 shrink-0 mt-0.5 text-[var(--color-primary)]"
          aria-hidden="true"
        />
        <span>
          Blood group matching and the 4-month (120-day) tracker are platform
          coordination safeguards only. Authorized transfusion professionals
          perform clinical screening and determine final medical eligibility.
        </span>
      </p>

      <ConfirmDialog
        open={reportOpen}
        title="Report or block this conversation?"
        description="Either party in Private Connect can block or report abuse while keeping personal contact numbers protected."
        confirmLabel="Submit demo report"
        cancelLabel="Keep open"
        tone="danger"
        onConfirm={() =>
          pushToast(
            "Simulated safety report logged for Platform Admin review.",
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
        <div className="py-12 text-center text-sm text-[var(--color-muted)]">
          Loading ShebaSetu Blood…
        </div>
      }
    >
      <PatientBloodInner />
    </Suspense>
  );
}
