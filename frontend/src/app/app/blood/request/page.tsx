"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { MapPin, MessageSquareLock, Plus, Search } from "lucide-react";
import {
  BLOOD_GROUPS,
  BloodProgressStepper,
  BloodSubpageHeader,
} from "@/components/blood/blood-subpage-header";
import { Modal } from "@/components/ui/modal";
import {
  FormField,
  LinkButton,
  PrimaryButton,
  SecondaryButton,
  StatusBadge,
} from "@/components/ui/primitives";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { useDemo } from "@/context/demo-context";
import { useLanguage } from "@/context/language-context";
import { cn } from "@/lib/utils";
import type { BloodGroup } from "@/types/shebasetu";

function BloodRequestTrackContent() {
  const searchParams = useSearchParams();
  const { state, createBloodRequest } = useDemo();
  const { t } = useLanguage();

  const req = state.bloodRequest;
  const isVerified = req.verificationStatus === "Hospital-verified";

  const [newReqOpen, setNewReqOpen] = useState(false);
  const [reqBloodGroup, setReqBloodGroup] = useState<BloodGroup>(
    req.bloodGroup
  );
  const [reqComponent, setReqComponent] = useState("Packed Red Cells (PRBC)");
  const [reqUnits, setReqUnits] = useState(2);
  const [reqHospital, setReqHospital] = useState(
    "City General Teaching Hospital (Demo)"
  );
  const [reqArea, setReqArea] = useState("Dhanmondi, Dhaka");

  /* Pre-fill & open request modal when navigated from empty search (?group=...) */
  useEffect(() => {
    const groupParam = searchParams.get("group");
    if (groupParam) {
      const upper = groupParam.trim().toUpperCase() as BloodGroup;
      if (BLOOD_GROUPS.includes(upper)) {
        setReqBloodGroup(upper);
        setNewReqOpen(true);
      }
    }
  }, [searchParams]);

  return (
    <div className="max-w-3xl mx-auto space-y-6 fade-in">
      <BloodSubpageHeader
        eyebrowEn="ShebaSetu Blood · Request & Tracking"
        eyebrowBn="সেবাসেতু ব্লাড · অনুরোধ ও ট্র্যাকিং"
        titleEn="Blood Request & 5-Step Status"
        titleBn="রক্তের অনুরোধ ও ৫-ধাপের অগ্রগতি"
        subtitleEn="Track hospital verification and coordination milestones, or submit a new blood request."
        subtitleBn="হাসপাতাল যাচাই ও সমন্বয়ের অগ্রগতি দেখুন অথবা নতুন রক্তের অনুরোধ জমা দিন।"
        rightAction={
          <button
            type="button"
            onClick={() => setNewReqOpen(true)}
            className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-[11px] text-sm font-semibold text-white bg-[#C81E3A] hover:bg-[#A61730] transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            {t("New Request", "নতুন অনুরোধ")}
          </button>
        }
      />

      {/* Focused Active Request Card */}
      <section className="ss-glass-card rounded-[18px] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-[var(--border-default)]">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-[14px] bg-[#C81E3A] text-white flex flex-col items-center justify-center shrink-0">
              <span className="text-xl font-extrabold leading-none">
                {req.bloodGroup}
              </span>
              <span className="text-[10px] font-semibold opacity-90 mt-0.5 tabular-nums">
                {req.unitsRequired}{" "}
                {t(req.unitsRequired === 1 ? "unit" : "units", "ব্যাগ")}
              </span>
            </div>

            <div className="space-y-1">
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

              <h2 className="text-base sm:text-lg font-bold text-[var(--color-heading)]">
                {req.component} — {req.hospitalName}
              </h2>
              <p className="text-xs text-[var(--color-muted)] flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {req.hospitalArea.replace(/\s*\(Illustrative\)/, "")}
                  {!isVerified
                    ? t(
                        " · Switch to Hospital role in header to verify",
                        " · যাচাই করতে হাসপাতাল ভূমিকায় যান"
                      )
                    : ""}
                </span>
              </p>
            </div>
          </div>
        </div>

        <BloodProgressStepper status={req.status} verified={isVerified} />

        <div className="pt-3 border-t border-[var(--border-default)] flex flex-wrap items-center justify-between gap-3">
          <LinkButton
            href={`/app/blood/find?group=${encodeURIComponent(req.bloodGroup)}`}
            variant="secondary"
            size="sm"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
            {t(
              `Find ${req.bloodGroup} Donors & Banks`,
              `${req.bloodGroup} দাতা ও ব্লাড ব্যাংক খুঁজুন`
            )}
          </LinkButton>

          <LinkButton href="/app/blood/chat" variant="primary" size="sm">
            <MessageSquareLock className="w-4 h-4" aria-hidden="true" />
            {t("Open Private Chat", "প্রাইভেট চ্যাট খুলুন")}
          </LinkButton>
        </div>
      </section>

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

          <FormField
            id="app-blood-hosp"
            label={t("Hospital name", "হাসপাতালের নাম")}
          >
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
    </div>
  );
}

export default function BloodRequestPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-3xl mx-auto py-12 text-center text-sm text-[var(--color-muted)]">
          Loading blood request…
        </div>
      }
    >
      <BloodRequestTrackContent />
    </Suspense>
  );
}
