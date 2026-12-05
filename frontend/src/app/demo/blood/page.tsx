"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock,
  Droplets,
  HeartHandshake,
  MapPin,
  MessageSquareLock,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  X,
} from "lucide-react";
import {
  BLOOD_GROUPS,
  BloodProgressStepper,
  cleanDonorName,
  cleanFacilityName,
} from "@/components/blood/blood-subpage-header";
import { PrivateConnectInbox } from "@/components/blood/private-connect-inbox";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Modal } from "@/components/ui/modal";
import {
  EmptyState,
  FormField,
  PrimaryButton,
  SecondaryButton,
  StatusBadge,
} from "@/components/ui/primitives";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { useDemo } from "@/context/demo-context";
import {
  DONOR_COOLDOWN_DAYS,
  getDonorDaysSinceLastDonation,
  getRemainingCooldownDays,
  isDonorInCooldown,
} from "@/lib/business-rules";
import { getPrivateConnectConversations } from "@/lib/private-connect";
import { cn, formatDateTime } from "@/lib/utils";
import type { BloodGroup } from "@/types/shebasetu";

type DemoBloodTab = "find" | "request" | "chat" | "hospital";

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

  const [tab, setTab] = useState<DemoBloodTab>("find");
  const [selectedGroup, setSelectedGroup] = useState<BloodGroup | null>(null);
  const [sourceView, setSourceView] = useState<"donors" | "banks">("donors");
  const [selectedEntityId, setSelectedEntityId] = useState<string | null>(null);

  const [selectedChatDonorId, setSelectedChatDonorId] = useState<string | null>(
    state.bloodRequest.activeDonorId || null
  );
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
  const activeChatDonor =
    state.bloodDonors.find((d) => d.id === req.activeDonorId) ??
    state.bloodDonors[0];
  const inboxThreads = getPrivateConnectConversations(req).flatMap(
    (conversation) => {
      const donor = state.bloodDonors.find(
        (item) => item.id === conversation.donorId
      );
      return donor ? [{ conversation, request: req, donor }] : [];
    }
  );

  const matchingDonors = useMemo(() => {
    if (!selectedGroup) return [];
    return state.bloodDonors
      .filter((d) => d.bloodGroup === selectedGroup)
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [selectedGroup, state.bloodDonors]);

  const matchingBanks = useMemo(() => {
    if (!selectedGroup) return [];
    return state.bloodBankResponses.filter(
      (bb) => bb.bloodGroup === selectedGroup
    );
  }, [selectedGroup, state.bloodBankResponses]);

  const selectedDonor =
    sourceView === "donors" && selectedEntityId
      ? state.bloodDonors.find((d) => d.id === selectedEntityId) ?? null
      : null;
  const selectedBank =
    sourceView === "banks" && selectedEntityId
      ? state.bloodBankResponses.find((bb) => bb.id === selectedEntityId) ??
        null
      : null;

  const handleOpenChatWithDonor = (donorId: string) => {
    selectActiveBloodDonor(donorId);
    setSelectedChatDonorId(donorId);
    setTab("chat");
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
      {/* Clean Unstacked Header + 4 Single-Purpose Tabs */}
      <header className="ss-glass-card rounded-[18px] p-5 sm:p-6 pb-0">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FB7185]">
              <HeartHandshake className="w-3.5 h-3.5" aria-hidden="true" />
              Free Community Service · Zero Fees
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--color-heading)]">
              ShebaSetu Blood Coordination
            </h1>
            <p className="text-xs sm:text-sm text-[var(--color-body)] max-w-2xl">
              Choose one focused section below — find donors and blood banks,
              track requests, chat privately, or test hospital verification.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setNewReqOpen(true)}
            className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-[11px] text-sm font-semibold text-white bg-[#C81E3A] hover:bg-[#A61730] transition-colors shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            New Request
          </button>
        </div>

        <div
          role="tablist"
          aria-label="Blood coordination sections"
          className="mt-5 flex gap-5 overflow-x-auto"
        >
          {(
            [
              { id: "find", label: "Find Blood", icon: Search },
              { id: "request", label: "Request & Track", icon: ClipboardList },
              {
                id: "chat",
                label: "Private Connect",
                icon: MessageSquareLock,
              },
              {
                id: "hospital",
                label: "Hospital Desk (Demo)",
                icon: ShieldCheck,
              },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                onClick={() => {
                  setTab(item.id);
                  setSelectedEntityId(null);
                }}
                className={cn(
                  "pb-3 inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold whitespace-nowrap border-b-2 transition-colors",
                  tab === item.id
                    ? "text-[#FB7185] border-[#C81E3A]"
                    : "text-[var(--color-muted)] border-transparent hover:text-[var(--color-heading)]"
                )}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* TAB 1: FIND BLOOD — Names Only -> Detail View */}
      {tab === "find" ? (
        selectedDonor ? (
          <section className="ss-glass-card rounded-[18px] p-5 sm:p-6 space-y-5 max-w-3xl mx-auto">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-[var(--border-default)]">
              <SecondaryButton
                size="sm"
                onClick={() => setSelectedEntityId(null)}
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Back to search results
              </SecondaryButton>
              <StatusBadge
                tone={
                  selectedDonor.verificationSource === "Facility-verified"
                    ? "teal"
                    : "neutral"
                }
              >
                {selectedDonor.verificationSource}
              </StatusBadge>
            </div>

            <div className="flex items-center gap-3.5">
              <span className="w-13 h-13 rounded-[14px] bg-[#C81E3A] text-white flex items-center justify-center text-lg font-extrabold shrink-0">
                {selectedDonor.bloodGroup}
              </span>
              <div>
                <h2 className="text-lg font-bold text-[var(--color-heading)]">
                  {cleanDonorName(selectedDonor.displayName)}
                </h2>
                <p className="text-xs text-[var(--color-muted)]">
                  {selectedDonor.generalArea} (~{selectedDonor.distanceKm} km)
                </p>
              </div>
            </div>

            <div className="ss-recessed rounded-[14px] p-4 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
              <span className="font-semibold text-[var(--color-heading)]">
                4-Month (120-Day) Recovery Status
              </span>
              {isDonorInCooldown(selectedDonor) ? (
                <StatusBadge tone="warning">
                  Cooldown · {getRemainingCooldownDays(selectedDonor)}d left
                </StatusBadge>
              ) : (
                <StatusBadge tone="success">
                  {getDonorDaysSinceLastDonation(selectedDonor) ??
                    DONOR_COOLDOWN_DAYS}
                  d elapsed · Available
                </StatusBadge>
              )}
            </div>

            <div className="flex justify-end">
              {!isDonorInCooldown(selectedDonor) &&
              selectedDonor.availabilityStatus === "Available for requests" ? (
                <PrimaryButton
                  onClick={() => handleOpenChatWithDonor(selectedDonor.id)}
                >
                  <MessageSquareLock className="w-4 h-4" aria-hidden="true" />
                  Open Private Chat
                </PrimaryButton>
              ) : (
                <SecondaryButton disabled>
                  <Clock className="w-4 h-4" aria-hidden="true" />
                  In 120-Day Recovery Cooldown
                </SecondaryButton>
              )}
            </div>
          </section>
        ) : selectedBank ? (
          <section className="ss-glass-card rounded-[18px] p-5 sm:p-6 space-y-5 max-w-3xl mx-auto">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-[var(--border-default)]">
              <SecondaryButton
                size="sm"
                onClick={() => setSelectedEntityId(null)}
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Back to search results
              </SecondaryButton>
              <StatusBadge tone="info">{selectedBank.updateMethod}</StatusBadge>
            </div>

            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <span className="w-13 h-13 rounded-[14px] bg-[#C81E3A] text-white flex items-center justify-center text-lg font-extrabold shrink-0">
                  {selectedBank.bloodGroup}
                </span>
                <div>
                  <h2 className="text-lg font-bold text-[var(--color-heading)]">
                    {cleanFacilityName(selectedBank.facilityName)}
                  </h2>
                  <p className="text-xs text-[var(--color-muted)]">
                    {selectedBank.area} · {selectedBank.component}
                  </p>
                </div>
              </div>
              <div className="sm:text-right">
                <p className="text-xl font-extrabold text-[var(--color-heading)] tabular-nums">
                  {selectedBank.reportedUnits} unit
                  {selectedBank.reportedUnits === 1 ? "" : "s"}
                </p>
                <p className="text-[11px] text-[var(--color-muted)]">
                  Updated {formatDateTime(selectedBank.lastUpdated)}
                </p>
              </div>
            </div>

            <p className="ss-recessed rounded-[14px] p-4 text-xs text-[var(--color-body)] leading-relaxed">
              {selectedBank.screeningNotice}
            </p>
          </section>
        ) : (
          <div className="max-w-3xl mx-auto space-y-5">
            <section className="ss-glass-card rounded-[18px] p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">
                  1. Select blood group
                </span>
                {selectedGroup ? (
                  <button
                    type="button"
                    onClick={() => setSelectedGroup(null)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-muted)] hover:text-[var(--color-heading)]"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                    Clear
                  </button>
                ) : null}
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                {BLOOD_GROUPS.map((bg) => {
                  const active = selectedGroup === bg;
                  return (
                    <button
                      key={bg}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setSelectedGroup(active ? null : bg);
                        setSelectedEntityId(null);
                      }}
                      className={cn(
                        "h-10 rounded-[10px] text-sm font-bold border transition-colors",
                        active
                          ? "bg-[#C81E3A] text-white border-[#C81E3A]"
                          : "bg-[var(--surface-elevated)] text-[var(--color-heading)] border-[var(--border-strong)]"
                      )}
                    >
                      {bg}
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-[var(--border-default)] flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">
                  2. Source
                </span>
                <div className="inline-flex rounded-[10px] ss-recessed p-1">
                  <button
                    type="button"
                    aria-pressed={sourceView === "donors"}
                    onClick={() => {
                      setSourceView("donors");
                      setSelectedEntityId(null);
                    }}
                    className={cn(
                      "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-xs font-semibold transition-colors",
                      sourceView === "donors"
                        ? "bg-[var(--surface-card)] text-[var(--color-heading)] shadow-[var(--shadow-xs)]"
                        : "text-[var(--color-muted)]"
                    )}
                  >
                    <UserCheck
                      className="w-3.5 h-3.5 text-[#FB7185]"
                      aria-hidden="true"
                    />
                    Voluntary Donors
                  </button>
                  <button
                    type="button"
                    aria-pressed={sourceView === "banks"}
                    onClick={() => {
                      setSourceView("banks");
                      setSelectedEntityId(null);
                    }}
                    className={cn(
                      "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-xs font-semibold transition-colors",
                      sourceView === "banks"
                        ? "bg-[var(--surface-card)] text-[var(--color-heading)] shadow-[var(--shadow-xs)]"
                        : "text-[var(--color-muted)]"
                    )}
                  >
                    <Building2
                      className="w-3.5 h-3.5 text-[var(--color-primary)]"
                      aria-hidden="true"
                    />
                    Blood Banks
                  </button>
                </div>
              </div>
            </section>

            {!selectedGroup ? (
              <section className="ss-glass-card rounded-[18px] p-6 sm:p-8 text-center space-y-3">
                <div className="w-11 h-11 rounded-full bg-[#C81E3A]/12 border border-[#C81E3A]/30 text-[#FB7185] flex items-center justify-center mx-auto">
                  <Droplets className="w-5 h-5" aria-hidden="true" />
                </div>
                <h2 className="text-base font-bold text-[var(--color-heading)]">
                  Select a blood group above to view matching names
                </h2>
                <p className="text-xs text-[var(--color-muted)]">
                  Click any donor or blood bank name in the results to inspect
                  full details.
                </p>
              </section>
            ) : sourceView === "donors" ? (
              matchingDonors.length === 0 ? (
                <EmptyState
                  title={`No ${selectedGroup} donors listed yet`}
                  description="Submit a request so newly available donors can respond."
                  action={
                    <PrimaryButton
                      size="sm"
                      onClick={() => {
                        setReqBloodGroup(selectedGroup);
                        setNewReqOpen(true);
                      }}
                    >
                      Submit {selectedGroup} request
                    </PrimaryButton>
                  }
                />
              ) : (
                <ul className="ss-glass-card rounded-[18px] divide-y divide-[var(--border-default)] overflow-hidden">
                  {matchingDonors.map((donor) => (
                    <li key={donor.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedEntityId(donor.id)}
                        className="w-full min-h-14 px-5 py-4 text-left flex items-center justify-between gap-3 hover:bg-[var(--surface-elevated)] transition-colors group"
                      >
                        <span className="text-sm sm:text-base font-semibold text-[var(--color-heading)] group-hover:text-[#FB7185] truncate">
                          {cleanDonorName(donor.displayName)}
                        </span>
                        <ChevronRight
                          className="w-4 h-4 text-[var(--color-muted)] group-hover:text-[#FB7185] shrink-0"
                          aria-hidden="true"
                        />
                      </button>
                    </li>
                  ))}
                </ul>
              )
            ) : matchingBanks.length === 0 ? (
              <EmptyState
                title={`No ${selectedGroup} blood bank stock reported`}
                description="Switch to Voluntary Donors or submit a hospital request."
              />
            ) : (
              <ul className="ss-glass-card rounded-[18px] divide-y divide-[var(--border-default)] overflow-hidden">
                {matchingBanks.map((bb) => (
                  <li key={bb.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedEntityId(bb.id)}
                      className="w-full min-h-14 px-5 py-4 text-left flex items-center justify-between gap-3 hover:bg-[var(--surface-elevated)] transition-colors group"
                    >
                      <span className="text-sm sm:text-base font-semibold text-[var(--color-heading)] group-hover:text-[#FB7185] truncate">
                        {cleanFacilityName(bb.facilityName)}
                      </span>
                      <ChevronRight
                        className="w-4 h-4 text-[var(--color-muted)] group-hover:text-[#FB7185] shrink-0"
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )
      ) : tab === "request" ? (
        /* TAB 2: REQUEST & TRACK */
        <section className="ss-glass-card rounded-[18px] p-5 sm:p-6 space-y-5 max-w-3xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-[14px] bg-[#C81E3A] text-white flex flex-col items-center justify-center shrink-0">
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
                  <StatusBadge tone={isVerified ? "success" : "warning"}>
                    {isVerified ? "Hospital verified" : "Verification pending"}
                  </StatusBadge>
                  <StatusBadge tone="teal">{req.status}</StatusBadge>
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
              <SecondaryButton size="sm" onClick={() => setTab("hospital")}>
                Demo: verify as hospital
              </SecondaryButton>
            ) : null}
          </div>

          <BloodProgressStepper status={req.status} verified={isVerified} />
        </section>
      ) : tab === "chat" ? (
        /* TAB 3: PRIVATE CONNECT INBOX */
        <PrivateConnectInbox
          threads={inboxThreads}
          selectedDonorId={selectedChatDonorId}
          onSelectConversation={(donorId) => {
            selectActiveBloodDonor(donorId);
            setSelectedChatDonorId(donorId);
          }}
          onBackToInbox={() => setSelectedChatDonorId(null)}
          onSendMessage={(donorId, text) =>
            sendPrivateConnectMessage(text, donorId)
          }
          onTogglePhoneConsent={toggleRequesterPhoneConsent}
          onReport={() => setReportOpen(true)}
        />
      ) : (
        /* TAB 4: HOSPITAL VERIFICATION & DONATION REPORTING DESK */
        <div className="max-w-3xl mx-auto space-y-5">
          <section className="ss-glass-card rounded-[18px] p-5 sm:p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-bold text-[var(--color-primary)] uppercase tracking-wider">
                  Step 1 · Hospital Request Verification
                </span>
                <h2 className="mt-1 text-lg font-bold text-[var(--color-heading)]">
                  Verify emergency request {req.referenceCode}
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-[var(--color-body)]">
                  Authorized hospital staff confirm clinical authenticity so
                  verified requests stand out clearly to donors.
                </p>
              </div>
              <StatusBadge tone={isVerified ? "success" : "warning"}>
                {isVerified ? "Verified" : "Pending"}
              </StatusBadge>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <PrimaryButton
                size="sm"
                onClick={toggleHospitalBloodVerification}
              >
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

          <section className="ss-glass-card rounded-[18px] p-5 sm:p-6 space-y-4">
            <div>
              <span className="text-xs font-bold text-[#FB7185] uppercase tracking-wider">
                Step 2 · Facility-Reported Donation & 4-Month (120-Day) Cooldown
              </span>
              <h2 className="mt-1 text-lg font-bold text-[var(--color-heading)]">
                Record a completed donation at the hospital desk
              </h2>
            </div>

            <div className="ss-recessed rounded-[12px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-[var(--color-heading)]">
                  {cleanDonorName(activeChatDonor.displayName)}
                </p>
                <p className="text-xs text-[var(--color-muted)]">
                  {isDonorInCooldown(activeChatDonor)
                    ? `In 120-day cooldown (${getRemainingCooldownDays(activeChatDonor)}d remaining)`
                    : `Group ${activeChatDonor.bloodGroup} · Ready for facility reporting`}
                </p>
              </div>
              <PrimaryButton
                size="sm"
                disabled={isDonorInCooldown(activeChatDonor)}
                onClick={() =>
                  recordHospitalVerifiedDonation(activeChatDonor.id)
                }
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                Confirm Donation & Apply Cooldown
              </PrimaryButton>
            </div>
          </section>
        </div>
      )}

      <p className="text-xs text-[var(--color-muted)] flex items-start gap-2 max-w-3xl mx-auto">
        <ShieldAlert
          className="w-4 h-4 shrink-0 mt-0.5 text-[var(--color-primary)]"
          aria-hidden="true"
        />
        <span>
          Blood group matching is preliminary discovery only. Authorized
          donation-centre professionals handle all screening and transfusion
          decisions.
        </span>
      </p>

      {/* Create New Blood Request Modal */}
      <Modal
        open={newReqOpen}
        onClose={() => setNewReqOpen(false)}
        title="Submit a blood request"
        description="Starts as 'Verification pending' so coordination can begin while the hospital verifies."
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
                setTab("request");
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
            id="blood-req-units"
            label="How many units are needed?"
            value={reqUnits}
            onChange={setReqUnits}
            min={1}
            max={6}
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

      <ConfirmDialog
        open={reportOpen}
        title="Report or end this conversation?"
        description="Either participant can block, report abuse, or close the conversation at any time while keeping personal contact details protected."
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
