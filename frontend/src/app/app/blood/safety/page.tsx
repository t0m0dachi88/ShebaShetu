"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Activity,
  CalendarClock,
  CheckCircle2,
  ShieldCheck,
  SlidersHorizontal,
  UserPlus,
  UserRound,
} from "lucide-react";
import {
  BLOOD_GROUPS,
  BloodSubpageHeader,
  cleanDonorName,
} from "@/components/blood/blood-subpage-header";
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
import { cn } from "@/lib/utils";
import type { BloodDonor, BloodGroup } from "@/types/shebasetu";

type SafetyView = "donor" | "tracker";

function DonorSafetyPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const {
    state,
    registerUserAsBloodDonor,
    updateDonorAvailability,
    donorRespondToRequest,
    simulateDonorCooldownDays,
  } = useDemo();
  const { t } = useLanguage();

  const myDonorProfile = user
    ? state.bloodDonors.find((d) => d.userId === user.id) ?? null
    : null;

  const viewParam = searchParams.get("view");
  const donorParam = searchParams.get("donor");
  const view: SafetyView =
    viewParam === "tracker" || Boolean(donorParam) ? "tracker" : "donor";

  const setView = (next: SafetyView) => {
    router.replace(`/app/blood/safety?view=${next}`, { scroll: false });
  };

  const [inspectedDonorId, setInspectedDonorId] = useState<string>(
    donorParam || myDonorProfile?.id || "dnr-3"
  );

  useEffect(() => {
    if (donorParam) {
      setInspectedDonorId(donorParam);
    }
  }, [donorParam]);

  const trackedDonor =
    (myDonorProfile && inspectedDonorId === myDonorProfile.id
      ? myDonorProfile
      : state.bloodDonors.find((d) => d.id === inspectedDonorId)) ??
    myDonorProfile ??
    state.bloodDonors[0];

  /* Voluntary Donor Registration Form State */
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

  const req = state.bloodRequest;
  const isVerified = req.verificationStatus === "Hospital-verified";

  const trackedDaysRaw = getDonorDaysSinceLastDonation(trackedDonor);
  const trackedDays = trackedDaysRaw ?? DONOR_COOLDOWN_DAYS;
  const trackedInCooldown = isDonorInCooldown(trackedDonor);
  const trackedRemaining = getRemainingCooldownDays(trackedDonor);
  const trackedPct = Math.min(
    100,
    Math.round((trackedDays / DONOR_COOLDOWN_DAYS) * 100)
  );

  return (
    <div className="max-w-3xl mx-auto space-y-6 fade-in">
      <BloodSubpageHeader
        eyebrowEn="ShebaSetu Blood · Voluntary Donor & Health Guard"
        eyebrowBn="সেবাসেতু ব্লাড · দাতা প্রোফাইল ও স্বাস্থ্য সুরক্ষা"
        titleEn="Donor Profile & 120-Day Safety"
        titleBn="দাতা প্রোফাইল ও ১২০-দিনের সুরক্ষা"
        subtitleEn="Switch between your voluntary donor status and the 4-month (120-day) recovery simulator."
        subtitleBn="আপনার দাতা প্রোফাইল এবং ৪-মাসের (১২০ দিন) সুস্থতা ট্র্যাকারের মধ্যে পরিবর্তন করুন।"
      />

      {/* Clean Single-Purpose View Toggle (Prevents Vertical Stacking) */}
      <div
        role="tablist"
        aria-label={t("Donor and safety views", "দাতা ও সুরক্ষা ভিউ")}
        className="inline-flex rounded-[12px] ss-recessed p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={view === "donor"}
          onClick={() => setView("donor")}
          className={cn(
            "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[9px] text-xs font-semibold transition-colors",
            view === "donor"
              ? "bg-[var(--surface-card)] text-[var(--color-heading)] shadow-[var(--shadow-xs)]"
              : "text-[var(--color-muted)] hover:text-[var(--color-heading)]"
          )}
        >
          {myDonorProfile ? (
            <UserRound className="w-3.5 h-3.5 text-[#FB7185]" aria-hidden="true" />
          ) : (
            <UserPlus className="w-3.5 h-3.5 text-[#FB7185]" aria-hidden="true" />
          )}
          {myDonorProfile
            ? t(
                `My Donor Profile (${myDonorProfile.bloodGroup})`,
                `আমার দাতা প্রোফাইল (${myDonorProfile.bloodGroup})`
              )
            : t("Become a Donor", "স্বেচ্ছাসেবী দাতা হন")}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={view === "tracker"}
          onClick={() => setView("tracker")}
          className={cn(
            "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[9px] text-xs font-semibold transition-colors",
            view === "tracker"
              ? "bg-[var(--surface-card)] text-[var(--color-heading)] shadow-[var(--shadow-xs)]"
              : "text-[var(--color-muted)] hover:text-[var(--color-heading)]"
          )}
        >
          <Activity
            className="w-3.5 h-3.5 text-[var(--color-primary)]"
            aria-hidden="true"
          />
          {t("120-Day Safety Guard", "১২০-দিনের সুরক্ষা ট্র্যাকার")}
        </button>
      </div>

      {view === "donor" ? (
        !myDonorProfile ? (
          /* VIEW 1A: OPT-IN VOLUNTARY DONOR REGISTRATION */
          <section className="ss-glass-card rounded-[18px] p-5 sm:p-7 space-y-5">
            <div className="space-y-1.5 max-w-2xl">
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-[var(--color-heading)]">
                {t(
                  "Register as a voluntary blood donor",
                  "স্বেচ্ছাসেবী রক্তদাতা হিসেবে নিবন্ধন করুন"
                )}
              </h2>
              <p className="text-xs sm:text-sm text-[var(--color-body)] leading-relaxed">
                {t(
                  "Exact home addresses are never stored or shown, phone numbers stay hidden until mutual consent, and you can pause or decline any request without penalty.",
                  "সঠিক ঠিকানা কখনো দেখানো হয় না, উভয় পক্ষের সম্মতি ছাড়া ফোন নম্বর গোপন থাকে এবং যেকোনো সময় বিরতি নিতে পারবেন।"
                )}
              </p>
            </div>

            <form onSubmit={handleRegisterDonor} className="space-y-5">
              <div>
                <span className="block text-sm font-semibold text-[var(--color-heading)] mb-2">
                  {t("Your blood group", "আপনার রক্তের গ্রুপ")}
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
                        e.target.value as "Self-reported" | "Facility-verified"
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
                    "Used for the 120-day platform safeguard.",
                    "১২০-দিনের প্ল্যাটফর্ম বিরতির জন্য ব্যবহৃত হয়।"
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

              <div className="space-y-3 rounded-[12px] ss-recessed p-4 text-xs sm:text-sm">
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
          /* VIEW 1B: REGISTERED DONOR PROFILE */
          <section className="ss-glass-card rounded-[18px] p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <span className="w-13 h-13 rounded-[14px] bg-[#C81E3A] text-white text-xl font-extrabold flex items-center justify-center shrink-0">
                  {myDonorProfile.bloodGroup}
                </span>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-lg font-bold text-[var(--color-heading)]">
                      {cleanDonorName(myDonorProfile.displayName)}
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
                  "Authorized medical staff determine final eligibility after cooldown ends.",
                  "বিরতি শেষে চূড়ান্ত চিকিৎসা যোগ্যতা অনুমোদিত চিকিৎসকরাই নির্ধারণ করবেন।"
                )}
              </div>
            ) : !declinedDemoRequest &&
              myDonorProfile.availabilityStatus === "Available for requests" ? (
              <div className="ss-recessed rounded-[14px] p-4 space-y-3">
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
                  {req.unitsRequired} {t("units of", "ব্যাগ")} {req.bloodGroup} (
                  {req.component}) — {req.hospitalName}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <PrimaryButton
                    size="sm"
                    onClick={() => {
                      donorRespondToRequest(myDonorProfile.id, true);
                      router.push(
                        `/app/blood/chat?donor=${encodeURIComponent(
                          myDonorProfile.id
                        )}`
                      );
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
        )
      ) : (
        /* VIEW 2: 120-DAY DONOR RECOVERY GUARD SIMULATOR */
        <section className="ss-glass-card rounded-[18px] p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-[var(--color-heading)]">
                {t(
                  "4-Month (120-Day) Recovery Guard",
                  "৪-মাসের (১২০ দিন) সুস্থতা সুরক্ষা ট্র্যাকার"
                )}
              </h2>
              <p className="text-xs sm:text-sm text-[var(--color-body)]">
                {t(
                  "Drag the demo slider below to inspect how matching eligibility flips at day 120.",
                  "নিচের ডেমো স্লাইডার সরিয়ে ১২০ দিনের সীমা পরীক্ষা করুন।"
                )}
              </p>
            </div>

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
                      {cleanDonorName(d.displayName)}
                      {isMe ? " (You)" : ""} · {d.bloodGroup} (
                      {getDonorDaysSinceLastDonation(d) ?? "120+"}d)
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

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
                    {cleanDonorName(trackedDonor.displayName)}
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
                  {trackedDays} / {DONOR_COOLDOWN_DAYS} {t("days", "দিন")} (
                  {trackedPct}%)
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
                        simulateDonorCooldownDays(trackedDonor.id, preset.days)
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

            <div className="pt-3 border-t border-[var(--border-default)] space-y-2.5">
              <h3 className="text-xs font-bold text-[var(--color-heading)] flex items-center gap-1.5">
                <CalendarClock
                  className="w-3.5 h-3.5 text-[var(--color-primary)]"
                  aria-hidden="true"
                />
                {t("Recorded donation history", "নিবন্ধিত রক্তদানের ইতিহাস")}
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
                    "No recorded donations yet.",
                    "এখনো কোনো রক্তদানের রেকর্ড নেই।"
                  )}
                </p>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default function DonorSafetyPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-3xl mx-auto py-12 text-center text-sm text-[var(--color-muted)]">
          Loading donor safety…
        </div>
      }
    >
      <DonorSafetyPageContent />
    </Suspense>
  );
}
