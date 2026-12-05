"use client";

import React, { useState } from "react";
import {
  Building2,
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
  UserCheck,
} from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Modal } from "@/components/ui/modal";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import {
  DangerButton,
  FormField,
  PrimaryButton,
  SecondaryButton,
  StatusBadge,
} from "@/components/ui/primitives";
import { useDemo } from "@/context/demo-context";
import { cn, formatDateTime } from "@/lib/utils";
import type { BloodGroup, BloodRequestStatus } from "@/types/shebasetu";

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
  "We are at the 2nd floor transfusion desk.",
  "Could you come by 10:00 AM for screening?",
  "Thank you — please let us know when you arrive.",
];

function BloodProgressStepper({
  status,
  verified,
}: {
  status: BloodRequestStatus;
  verified: boolean;
}) {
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
    { key: "submitted", label: "Submitted", stepState: "done" },
    {
      key: "verification",
      label: verified ? "Hospital verified" : "Pending verification",
      stepState: verified ? "done" : "pending_verification",
    },
    {
      key: "matching",
      label: "Matching",
      stepState: isDiscoveryRunning ? "done" : "upcoming",
    },
    {
      key: "coordinating",
      label: "Coordinating",
      stepState: isCoordinating ? "done" : "upcoming",
    },
    {
      key: "fulfilled",
      label: "Fulfilled",
      stepState: isFulfilled ? "done" : "upcoming",
    },
  ];

  const activeIdx = milestones.findLastIndex((m) => m.stepState === "done");

  return (
    <ol
      aria-label="Blood request progress"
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
                    ? "bg-[#E11D48] border-[#E11D48] text-white"
                    : isPendingVerif
                    ? "bg-[var(--status-warning-bg)] border-[var(--status-warning-border)] text-[var(--status-warning-fg)]"
                    : "bg-white border-[var(--border-strong)] text-[var(--color-muted)]"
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
                        : "bg-[#E11D48]"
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

export default function BloodCommunityDemoPage() {
  const {
    state,
    createBloodRequest,
    selectActiveBloodDonor,
    toggleHospitalBloodVerification,
    toggleRequesterPhoneConsent,
    sendPrivateConnectMessage,
    updateBloodRequestStatus,
    recordHospitalVerifiedDonation,
    pushToast,
  } = useDemo();

  const [tab, setTab] = useState<"matches" | "chat" | "hospital">("matches");
  const [sourceView, setSourceView] = useState<"donors" | "banks">("donors");
  const [draftMsg, setDraftMsg] = useState("");
  const [reportOpen, setReportOpen] = useState(false);

  /* New Request Modal State */
  const [newReqOpen, setNewReqOpen] = useState(false);
  const [reqBloodGroup, setReqBloodGroup] = useState<BloodGroup>("O+");
  const [reqComponent, setReqComponent] = useState("Packed Red Cells (PRBC)");
  const [reqUnits, setReqUnits] = useState(2);
  const [reqHospital, setReqHospital] = useState(
    "City General Teaching Hospital (Demo)"
  );
  const [reqArea, setReqArea] = useState("Dhanmondi, Dhaka");

  const req = state.bloodRequest;
  const isVerified = req.verificationStatus === "Hospital-verified";
  const mutualPhoneConsent =
    req.requesterConsentToSharePhone && req.donorConsentToSharePhone;

  const activeChatDonor =
    state.bloodDonors.find((d) => d.id === req.activeDonorId) ??
    state.bloodDonors[0];

  const availableDonorsCount = state.bloodDonors.filter(
    (d) => d.availabilityStatus === "Available for requests" && !d.cooldownUntil
  ).length;

  const handleOpenChatWithDonor = (donorId: string) => {
    selectActiveBloodDonor(donorId);
    setTab("chat");
  };

  return (
    <div>
      {/* Blood Coordination Header + Clean Tabs */}
      <section className="surface-blood-header">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 sm:pt-9">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-[#FFE4E6] text-[#BE123C]">
                <HeartHandshake className="w-3.5 h-3.5" aria-hidden="true" />
                Free Community Service · Zero Fees
              </span>
              <h1 className="font-display mt-2.5 text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--color-heading)]">
                ShebaSetu Blood Coordination
              </h1>
              <p className="mt-1 text-sm sm:text-base text-[var(--color-body)]">
                Find consenting voluntary donors and participating blood banks in
                one organized place, with private chat by default.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setNewReqOpen(true)}
              className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-[11px] text-sm font-semibold text-white bg-gradient-to-b from-[#F43F5E] to-[#E11D48] hover:from-[#E11D48] hover:to-[#BE123C] shadow-[0_4px_12px_-2px_rgba(225,29,72,0.38)] transition-colors shrink-0"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              New blood request
            </button>
          </div>

          {/* 3 Task-Focused Tabs */}
          <div
            role="tablist"
            aria-label="Blood coordination sections"
            className="mt-6 flex gap-6 overflow-x-auto"
          >
            {(
              [
                {
                  id: "matches",
                  label: "Request & Matches",
                  count: availableDonorsCount + state.bloodBankResponses.length,
                },
                {
                  id: "chat",
                  label: "Private Connect",
                  count: req.messages.length,
                },
                {
                  id: "hospital",
                  label: "Hospital Desk (Demo)",
                  count: isVerified ? 0 : 1,
                },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  "pb-3 text-sm font-semibold whitespace-nowrap border-b-2 -mb-px transition-colors",
                  tab === t.id
                    ? "text-[#BE123C] border-[#E11D48]"
                    : "text-[var(--color-body)] border-transparent hover:text-[var(--color-heading)]"
                )}
              >
                {t.label}
                {t.count > 0 ? (
                  <span
                    className={cn(
                      "ml-2 px-1.5 py-0.5 rounded-full text-[11px] font-bold tabular-nums",
                      tab === t.id
                        ? "bg-[#FFE4E6] text-[#BE123C]"
                        : "bg-[var(--neutral-100)] text-[var(--color-body)]"
                    )}
                  >
                    {t.count}
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
        {/* TAB 1: ACTIVE REQUEST + DUAL-SOURCE DISCOVERY */}
        {tab === "matches" ? (
          <>
            {/* Compact Active Request Card */}
            <section className="bg-white rounded-[16px] border border-[#F8D0D8] shadow-[var(--shadow-sm)] p-5 sm:p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-[14px] bg-gradient-to-br from-[#F43F5E] to-[#BE123C] text-white flex flex-col items-center justify-center shrink-0 shadow-xs">
                    <span className="text-xl font-extrabold leading-none">
                      {req.bloodGroup}
                    </span>
                    <span className="text-[10px] font-semibold opacity-90 mt-0.5 tabular-nums">
                      {req.unitsRequired} unit{req.unitsRequired === 1 ? "" : "s"}
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-[var(--color-muted)] tabular-nums">
                        {req.referenceCode}
                      </span>
                      {isVerified ? (
                        <StatusBadge tone="success">
                          Hospital verified
                        </StatusBadge>
                      ) : (
                        <StatusBadge tone="warning">
                          Verification pending
                        </StatusBadge>
                      )}
                    </div>
                    <h2 className="mt-1 text-lg font-bold text-[var(--color-heading)]">
                      {req.component} at {req.hospitalName}
                    </h2>
                    <p className="text-xs text-[var(--color-muted)] flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                      {req.hospitalArea}
                    </p>
                  </div>
                </div>

                {!isVerified ? (
                  <SecondaryButton
                    size="sm"
                    onClick={() => setTab("hospital")}
                  >
                    Demo: verify as hospital
                  </SecondaryButton>
                ) : (
                  <StatusBadge tone="teal">Status: {req.status}</StatusBadge>
                )}
              </div>

              <BloodProgressStepper status={req.status} verified={isVerified} />
            </section>

            {/* Dual-Source Discovery with Clean Segmented Toggle */}
            <section className="bg-white rounded-[16px] border border-[var(--border-default)] shadow-[var(--shadow-sm)] overflow-hidden">
              <div className="px-5 py-4 border-b border-[var(--border-default)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div
                  role="group"
                  aria-label="Choose blood discovery source"
                  className="inline-flex rounded-[11px] bg-[var(--neutral-100)] p-1"
                >
                  <button
                    type="button"
                    aria-pressed={sourceView === "donors"}
                    onClick={() => setSourceView("donors")}
                    className={cn(
                      "inline-flex items-center gap-2 px-3.5 py-2 rounded-[8px] text-xs sm:text-sm font-semibold transition-colors",
                      sourceView === "donors"
                        ? "bg-white text-[var(--color-heading)] shadow-[var(--shadow-xs)]"
                        : "text-[var(--color-body)] hover:text-[var(--color-heading)]"
                    )}
                  >
                    <UserCheck className="w-4 h-4 text-[#E11D48]" aria-hidden="true" />
                    Voluntary donors ({state.bloodDonors.length})
                  </button>
                  <button
                    type="button"
                    aria-pressed={sourceView === "banks"}
                    onClick={() => setSourceView("banks")}
                    className={cn(
                      "inline-flex items-center gap-2 px-3.5 py-2 rounded-[8px] text-xs sm:text-sm font-semibold transition-colors",
                      sourceView === "banks"
                        ? "bg-white text-[var(--color-heading)] shadow-[var(--shadow-xs)]"
                        : "text-[var(--color-body)] hover:text-[var(--color-heading)]"
                    )}
                  >
                    <Building2 className="w-4 h-4 text-[var(--color-primary)]" aria-hidden="true" />
                    Blood banks ({state.bloodBankResponses.length})
                  </button>
                </div>

                <p className="text-xs text-[var(--color-muted)]">
                  {sourceView === "donors"
                    ? "Only consenting donors shown · exact home addresses stay private"
                    : "Facility counts are preliminary until screened and cross-matched"}
                </p>
              </div>

              {sourceView === "donors" ? (
                <ul className="divide-y divide-[var(--border-default)]">
                  {state.bloodDonors.map((donor) => {
                    const inCooldown = Boolean(donor.cooldownUntil);
                    const isAvailable =
                      donor.availabilityStatus === "Available for requests" &&
                      !inCooldown;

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
                                ? "bg-[var(--neutral-100)] text-[var(--color-muted)]"
                                : "bg-[#FFF1F2] text-[#BE123C] border border-[#FECDD3]"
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
                              </h3>
                              <span className="text-xs text-[var(--color-muted)]">
                                · {donor.verificationSource}
                              </span>
                            </div>
                            <p className="text-xs text-[var(--color-muted)] mt-0.5">
                              {donor.generalArea} (~{donor.distanceKm} km)
                            </p>
                            {inCooldown ? (
                              <p className="mt-1.5 text-xs font-medium text-[var(--status-warning-fg)] flex items-center gap-1.5">
                                <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                Donation cooldown until {donor.cooldownUntil}{" "}
                                (last donated at{" "}
                                {donor.lastVerifiedDonation?.facility})
                              </p>
                            ) : donor.lastVerifiedDonation ? (
                              <p className="mt-1 text-xs text-[var(--color-body)]">
                                Last verified donation:{" "}
                                {donor.lastVerifiedDonation.date}
                              </p>
                            ) : null}
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0 sm:justify-end">
                          {isAvailable ? (
                            <PrimaryButton
                              size="sm"
                              onClick={() => handleOpenChatWithDonor(donor.id)}
                            >
                              <MessageSquareLock
                                className="w-4 h-4"
                                aria-hidden="true"
                              />
                              Private chat
                            </PrimaryButton>
                          ) : (
                            <StatusBadge tone="warning">
                              Paused · Cooldown
                            </StatusBadge>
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
                          <StatusBadge tone="info">
                            {bb.updateMethod}
                          </StatusBadge>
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
                          {bb.reportedUnits} unit
                          {bb.reportedUnits === 1 ? "" : "s"}
                        </p>
                        <p className="text-[11px] text-[var(--color-muted)]">
                          Reported available
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        ) : tab === "chat" ? (
          /* TAB 2: DEDICATED PRIVATE CONNECT CHAT */
          <section className="max-w-3xl mx-auto bg-white rounded-[18px] border border-[var(--border-default)] shadow-[var(--shadow-sm)] overflow-hidden">
            {/* Chat Header */}
            <div className="px-5 py-4 border-b border-[var(--border-default)] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-[12px] bg-[#FFF1F2] text-[#BE123C] border border-[#FECDD3] font-extrabold text-sm flex items-center justify-center">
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
                    Linked to {req.referenceCode} · Private Connect
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setReportOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-muted)] hover:text-[#BE123C] px-2.5 py-1.5 rounded-lg hover:bg-[#FFF1F2]"
              >
                <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                Report / Block
              </button>
            </div>

            {/* Mutual-Consent Phone Privacy Bar */}
            <div className="px-5 py-3.5 bg-[var(--surface-subtle)] border-b border-[#CBE4DF] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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
                      ? `Phone shared: ${activeChatDonor.revealedPhone}`
                      : `Phone hidden (${activeChatDonor.maskedPhone})`}
                  </p>
                  <p className="text-xs text-[var(--color-muted)]">
                    {mutualPhoneConsent
                      ? "Both you and the donor consented to share numbers."
                      : "The donor consented — share yours too if you'd like to call."}
                  </p>
                </div>
              </div>

              <SecondaryButton
                size="sm"
                onClick={toggleRequesterPhoneConsent}
              >
                {req.requesterConsentToSharePhone
                  ? "Hide phone number"
                  : "Share phone number"}
              </SecondaryButton>
            </div>

            {/* Messages Area */}
            <div className="p-5 space-y-3 min-h-[260px] max-h-[380px] overflow-y-auto bg-[var(--neutral-50)]">
              {req.messages.map((m) => (
                <div
                  key={m.id}
                  className={cn(
                    "rounded-[14px] px-4 py-3 text-sm max-w-[85%]",
                    m.sender === "system"
                      ? "mx-auto max-w-full bg-white border border-[var(--border-default)] text-xs text-[var(--color-muted)] text-center"
                      : m.sender === "requester"
                      ? "ml-auto bg-[var(--color-primary)] text-white"
                      : "mr-auto bg-white border border-[var(--border-default)] text-[var(--color-heading)] shadow-[var(--shadow-xs)]"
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

            {/* Quick Replies + Input */}
            <div className="p-4 border-t border-[var(--border-default)] bg-white space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {QUICK_REPLIES.map((qr) => (
                  <button
                    key={qr}
                    type="button"
                    onClick={() => sendPrivateConnectMessage(qr)}
                    className="px-2.5 py-1 rounded-full text-xs font-medium bg-[var(--neutral-50)] hover:bg-[var(--surface-tinted)] text-[var(--color-heading)] border border-[var(--border-default)] transition-colors"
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
                <label htmlFor="private-chat-input" className="sr-only">
                  Write a coordination message
                </label>
                <input
                  id="private-chat-input"
                  type="text"
                  value={draftMsg}
                  onChange={(e) => setDraftMsg(e.target.value)}
                  placeholder="Write a message to coordinate timing or location…"
                  className="flex-1 h-11 px-3.5 rounded-[11px] border border-[var(--border-strong)] text-sm"
                />
                <PrimaryButton type="submit">
                  <Send className="w-4 h-4" aria-hidden="true" />
                  Send
                </PrimaryButton>
              </form>
            </div>
          </section>
        ) : (
          /* TAB 3: HOSPITAL VERIFICATION & DONATION REPORTING DESK (DEMO PERSPECTIVE) */
          <div className="max-w-3xl mx-auto space-y-5">
            <section className="bg-white rounded-[16px] border border-[var(--border-default)] shadow-[var(--shadow-sm)] p-5 sm:p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-[var(--color-primary)] uppercase tracking-wider">
                    Step 1 · Hospital Request Verification
                  </span>
                  <h2 className="mt-1 text-lg font-bold text-[var(--color-heading)]">
                    Verify emergency request {req.referenceCode}
                  </h2>
                  <p className="mt-1 text-sm text-[var(--color-body)]">
                    Caregivers can submit immediately as{" "}
                    <strong>Verification pending</strong>. Authorized hospital
                    staff confirm clinical authenticity so verified requests
                    stand out clearly to donors.
                  </p>
                </div>
                <StatusBadge tone={isVerified ? "success" : "warning"}>
                  {isVerified ? "Verified" : "Pending"}
                </StatusBadge>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <PrimaryButton size="sm" onClick={toggleHospitalBloodVerification}>
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  {isVerified
                    ? "Mark back as Pending"
                    : "Confirm as Authorized Hospital"}
                </PrimaryButton>
                <SecondaryButton
                  size="sm"
                  onClick={() => updateBloodRequestStatus("Cancelled")}
                >
                  Close / Cancel Request
                </SecondaryButton>
              </div>
            </section>

            <section className="bg-white rounded-[16px] border border-[var(--border-default)] shadow-[var(--shadow-sm)] p-5 sm:p-6 space-y-4">
              <div>
                <span className="text-xs font-bold text-[#BE123C] uppercase tracking-wider">
                  Step 2 · Facility-Reported Donation & 4-Month (120-Day) Cooldown
                </span>
                <h2 className="mt-1 text-lg font-bold text-[var(--color-heading)]">
                  Record a completed donation at the hospital desk
                </h2>
                <p className="mt-1 text-sm text-[var(--color-body)]">
                  A donor&apos;s chat reply never marks a request fulfilled.
                  Only an authorized hospital or blood bank confirms fulfillment
                  — which updates the donor&apos;s history as{" "}
                  <strong>Facility-verified</strong> and applies the proposed{" "}
                  <strong>4-month (120-day) platform cooldown</strong>.
                </p>
              </div>

              <div className="rounded-[12px] bg-[var(--neutral-50)] border border-[var(--border-default)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-[var(--color-heading)]">
                    {activeChatDonor.displayName}
                  </p>
                  <p className="text-xs text-[var(--color-muted)]">
                    {activeChatDonor.cooldownUntil
                      ? `Already in cooldown until ${activeChatDonor.cooldownUntil}`
                      : `Group ${activeChatDonor.bloodGroup} · Ready for facility reporting`}
                  </p>
                </div>
                <PrimaryButton
                  size="sm"
                  disabled={Boolean(activeChatDonor.cooldownUntil)}
                  onClick={() =>
                    recordHospitalVerifiedDonation(activeChatDonor.id)
                  }
                >
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  Confirm Donation & Apply Cooldown
                </PrimaryButton>
              </div>

              <p className="text-xs text-[var(--color-muted)] leading-relaxed">
                <strong>Safety qualification:</strong> The 4-month (120-day) cooldown is a
                proposed platform safeguard subject to Bangladesh regulatory and
                facility validation. A cooldown ending never automatically
                establishes medical eligibility to donate.
              </p>
            </section>
          </div>
        )}

        {/* Calm Clinical Boundary Footer */}
        <p className="text-xs text-[var(--color-muted)] flex items-start gap-2 pt-2">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[var(--color-primary)]" aria-hidden="true" />
          <span>
            Blood group matching is preliminary discovery only. ShebaSetu never
            sells blood, pays donors, or determines clinical eligibility —
            authorized donation-centre professionals handle all screening and
            transfusion decisions.
          </span>
        </p>
      </div>

      {/* Create New Blood Request Modal */}
      <Modal
        open={newReqOpen}
        onClose={() => setNewReqOpen(false)}
        title="Submit a blood request"
        description="Starts as 'Verification pending' so you can begin coordinating right away while the hospital verifies."
        footer={
          <>
            <SecondaryButton onClick={() => setNewReqOpen(false)}>
              Cancel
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
                setTab("matches");
              }}
            >
              Submit request
            </PrimaryButton>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <span className="block text-sm font-semibold text-[var(--color-heading)] mb-2">
              Required blood group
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
                      ? "bg-[#E11D48] text-white border-[#E11D48]"
                      : "bg-white text-[var(--color-heading)] border-[var(--border-strong)] hover:bg-[#FFF1F2]"
                  )}
                >
                  {bg}
                </button>
              ))}
            </div>
          </div>

          <QuantityStepper
            id="blood-req-units"
            label="How many units are needed?"
            value={reqUnits}
            onChange={setReqUnits}
            min={1}
            max={6}
            hint="As specified by the treating clinician or hospital."
          />

          <FormField id="blood-req-comp" label="Blood component">
            <select
              id="blood-req-comp"
              value={reqComponent}
              onChange={(e) => setReqComponent(e.target.value)}
              className="w-full h-10 px-3 rounded-[10px] border border-[var(--border-strong)] text-sm font-medium"
            >
              <option>Packed Red Cells (PRBC)</option>
              <option>Whole Blood</option>
              <option>Platelets</option>
              <option>Fresh Frozen Plasma (FFP)</option>
            </select>
          </FormField>

          <FormField id="blood-req-hosp" label="Hospital name">
            <input
              id="blood-req-hosp"
              type="text"
              value={reqHospital}
              onChange={(e) => setReqHospital(e.target.value)}
              className="w-full h-10 px-3 rounded-[10px] border border-[var(--border-strong)] text-sm"
            />
          </FormField>

          <FormField id="blood-req-area" label="Area">
            <input
              id="blood-req-area"
              type="text"
              value={reqArea}
              onChange={(e) => setReqArea(e.target.value)}
              className="w-full h-10 px-3 rounded-[10px] border border-[var(--border-strong)] text-sm"
            />
          </FormField>
        </div>
      </Modal>

      {/* Report / Block Safety Dialog */}
      <ConfirmDialog
        open={reportOpen}
        title="Report or end this conversation?"
        description="In ShebaSetu Private Connect, either participant can block, report abuse, or close the conversation at any time while keeping personal contact details protected."
        confirmLabel="Submit Demo Safety Report"
        cancelLabel="Keep Chat Open"
        tone="danger"
        onConfirm={() =>
          pushToast(
            "Simulated safety report logged for Admin review. Conversation remains protected.",
            "warning"
          )
        }
        onClose={() => setReportOpen(false)}
      />
    </div>
  );
}
