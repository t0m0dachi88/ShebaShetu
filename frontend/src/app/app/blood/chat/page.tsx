"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BloodSubpageHeader } from "@/components/blood/blood-subpage-header";
import { PrivateConnectInbox } from "@/components/blood/private-connect-inbox";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useDemo } from "@/context/demo-context";
import { useLanguage } from "@/context/language-context";
import { getPrivateConnectConversations } from "@/lib/private-connect";

function BloodPrivateChatContent() {
  const searchParams = useSearchParams();
  const {
    state,
    selectActiveBloodDonor,
    toggleRequesterPhoneConsent,
    sendPrivateConnectMessage,
    pushToast,
  } = useDemo();
  const { t } = useLanguage();

  const donorParam = searchParams.get("donor");
  const [selectedChatDonorId, setSelectedChatDonorId] = useState<string | null>(
    donorParam || state.bloodRequest.activeDonorId || null
  );
  const [reportOpen, setReportOpen] = useState(false);

  useEffect(() => {
    if (donorParam) {
      selectActiveBloodDonor(donorParam);
      setSelectedChatDonorId(donorParam);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [donorParam]);

  const req = state.bloodRequest;
  const inboxThreads = getPrivateConnectConversations(req).flatMap(
    (conversation) => {
      const donor = state.bloodDonors.find(
        (item) => item.id === conversation.donorId
      );
      return donor ? [{ conversation, request: req, donor }] : [];
    }
  );

  return (
    <div className="max-w-6xl mx-auto space-y-5 fade-in">
      <BloodSubpageHeader
        eyebrowEn="ShebaSetu Blood · Private Connect"
        eyebrowBn="সেবাসেতু ব্লাড · প্রাইভেট কানেক্ট"
        titleEn="Private Donor Coordination"
        titleBn="নিরাপদ প্রাইভেট সমন্বয় চ্যাট"
        subtitleEn="Phone numbers remain hidden until both requester and donor explicitly enable sharing."
        subtitleBn="উভয় পক্ষের স্পষ্ট সম্মতি ছাড়া ফোন নম্বর গোপন থাকে।"
      />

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

export default function BloodPrivateChatPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-6xl mx-auto py-12 text-center text-sm text-[var(--color-muted)]">
          Loading Private Connect…
        </div>
      }
    >
      <BloodPrivateChatContent />
    </Suspense>
  );
}
