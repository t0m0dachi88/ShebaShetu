"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  Flag,
  Inbox,
  Lock,
  MessageSquareLock,
  Phone,
  Search,
  Send,
  ShieldCheck,
} from "lucide-react";
import { useLanguage } from "@/context/language-context";
import { formatDateTime, cn } from "@/lib/utils";
import type {
  BloodDonor,
  BloodEmergencyRequest,
  PrivateConnectConversation,
} from "@/types/shebasetu";

type InboxThread = {
  conversation: PrivateConnectConversation;
  request: BloodEmergencyRequest;
  donor: BloodDonor;
};

type Props = {
  threads: InboxThread[];
  selectedDonorId: string | null;
  onSelectConversation: (donorId: string) => void;
  onBackToInbox: () => void;
  onSendMessage: (donorId: string, text: string) => void;
  onTogglePhoneConsent: (donorId: string) => void;
  onReport: (donorId: string) => void;
};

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

function getDisplayName(donor: BloodDonor) {
  return donor.displayName.replace(" (Consenting Voluntary Donor)", "");
}

function getLastMessage(thread: InboxThread) {
  return thread.conversation.messages.at(-1);
}

export function PrivateConnectInbox({
  threads,
  selectedDonorId,
  onSelectConversation,
  onBackToInbox,
  onSendMessage,
  onTogglePhoneConsent,
  onReport,
}: Props) {
  const { t } = useLanguage();
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");

  const filteredThreads = useMemo(() => {
    const normalized = search.trim().toLowerCase();
    const newestFirst = [...threads].sort(
      (a, b) =>
        new Date(b.conversation.updatedAt).getTime() -
        new Date(a.conversation.updatedAt).getTime()
    );
    if (!normalized) return newestFirst;
    return newestFirst.filter(({ donor, request }) =>
      [
        getDisplayName(donor),
        donor.bloodGroup,
        request.referenceCode,
        request.hospitalName,
        request.hospitalArea,
      ]
        .join(" ")
        .toLowerCase()
        .includes(normalized)
    );
  }, [search, threads]);

  const selectedThread =
    threads.find((thread) => thread.donor.id === selectedDonorId) ?? null;
  const selectedDonor = selectedThread?.donor;
  const conversation = selectedThread?.conversation;
  const request = selectedThread?.request;
  const mutualPhoneConsent = Boolean(
    conversation?.requesterConsentToSharePhone &&
      conversation?.donorConsentToSharePhone
  );

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.trim() || !selectedDonor) return;
    onSendMessage(selectedDonor.id, draft.trim());
    setDraft("");
  };

  const selectThread = (donorId: string) => {
    setDraft("");
    onSelectConversation(donorId);
  };

  return (
    <section
      aria-label={t("Private Connect inbox", "প্রাইভেট কানেক্ট ইনবক্স")}
      className="grid min-h-[560px] h-[min(72vh,760px)] grid-cols-1 overflow-hidden rounded-[18px] border border-[var(--border-default)] bg-[var(--surface-card)] shadow-[var(--shadow-sm)] lg:grid-cols-[320px_minmax(0,1fr)]"
    >
      {/* Inbox list */}
      <aside
        className={cn(
          "min-h-0 flex-col border-r border-[var(--border-default)] bg-[var(--surface-card)]",
          selectedThread ? "hidden lg:flex" : "flex"
        )}
      >
        <div className="border-b border-[var(--border-default)] px-4 py-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[var(--color-heading)]">
                {t("Private Connect", "প্রাইভেট কানেক্ট")}
              </h2>
              <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                {t(
                  `${threads.length} conversation${threads.length === 1 ? "" : "s"}`,
                  `${threads.length}টি কথোপকথন`
                )}
              </p>
            </div>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--surface-tinted)] text-[var(--color-primary)]">
              <Inbox className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <label className="mt-4 flex h-10 items-center gap-2 rounded-xl border border-[var(--border-default)] bg-[var(--surface-elevated)] px-3 text-[var(--color-muted)] focus-within:border-[var(--focus-ring)]">
            <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="sr-only">{t("Search conversations", "কথোপকথন খুঁজুন")}</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t("Search chats…", "চ্যাট খুঁজুন…")}
              className="min-w-0 flex-1 border-0 bg-transparent p-0 text-sm text-[var(--color-heading)] outline-none placeholder:text-[var(--color-muted)] focus:ring-0"
            />
          </label>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          {filteredThreads.length ? (
            <ul className="divide-y divide-[var(--border-default)]">
              {filteredThreads.map((thread) => {
                const lastMessage = getLastMessage(thread);
                const isSelected = thread.donor.id === selectedDonorId;
                return (
                  <li key={thread.conversation.id}>
                    <button
                      type="button"
                      onClick={() => selectThread(thread.donor.id)}
                      aria-current={isSelected ? "true" : undefined}
                      className={cn(
                        "flex w-full items-start gap-3 px-4 py-4 text-left transition-colors hover:bg-[var(--surface-elevated)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--focus-ring)]",
                        isSelected && "bg-[var(--surface-tinted)] hover:bg-[var(--surface-tinted)]"
                      )}
                    >
                      <span
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#EF8BC4]/30 bg-[#39213A] text-sm font-extrabold text-[#F4B4D5]"
                        aria-hidden="true"
                      >
                        {thread.donor.bloodGroup}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span className="truncate text-sm font-semibold text-[var(--color-heading)]">
                            {getDisplayName(thread.donor)}
                          </span>
                          <span className="shrink-0 text-[10px] text-[var(--color-muted)]">
                            {lastMessage
                              ? formatDateTime(lastMessage.timestamp).split(",").slice(-1)[0].trim()
                              : ""}
                          </span>
                        </span>
                        <span className="mt-0.5 block truncate text-[11px] text-[var(--color-muted)]">
                          {thread.request.referenceCode} · {thread.request.bloodGroup} · {thread.request.hospitalArea}
                        </span>
                        <span className="mt-1 block truncate text-xs text-[var(--color-body)]">
                          {lastMessage?.text ?? t("No messages yet", "এখনও কোনো বার্তা নেই")}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="px-5 py-10 text-center">
              <Search className="mx-auto h-7 w-7 text-[var(--color-muted)]" aria-hidden="true" />
              <p className="mt-3 text-sm font-semibold text-[var(--color-heading)]">
                {t("No conversations found", "কোনো কথোপকথন পাওয়া যায়নি")}
              </p>
              <p className="mt-1 text-xs text-[var(--color-muted)]">
                {t("Try another name, blood group or request ID.", "অন্য নাম, রক্তের গ্রুপ বা অনুরোধ নম্বর দিয়ে খুঁজুন।")}
              </p>
            </div>
          )}
        </div>
      </aside>

      {/* Selected conversation */}
      <div
        className={cn(
          "min-h-0 min-w-0 flex-col bg-[var(--surface-canvas)]",
          selectedThread ? "flex" : "hidden lg:flex"
        )}
      >
        {selectedThread && selectedDonor && conversation && request ? (
          <>
            <header className="flex items-center justify-between gap-3 border-b border-[var(--border-default)] bg-[var(--surface-card)] px-4 py-3.5 sm:px-5">
              <div className="flex min-w-0 items-center gap-3">
                <button
                  type="button"
                  onClick={onBackToInbox}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--color-muted)] hover:bg-[var(--surface-elevated)] lg:hidden"
                  aria-label={t("Back to inbox", "ইনবক্সে ফিরুন")}
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#EF8BC4]/30 bg-[#39213A] text-sm font-extrabold text-[#F4B4D5]">
                  {selectedDonor.bloodGroup}
                </span>
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-bold text-[var(--color-heading)]">
                    {getDisplayName(selectedDonor)}
                  </h3>
                  <p className="truncate text-xs text-[var(--color-muted)]">
                    {request.referenceCode} · {request.hospitalName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onReport(selectedDonor.id)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-[var(--color-muted)] transition-colors hover:bg-[var(--status-danger-bg)] hover:text-[var(--status-danger-fg)]"
              >
                <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{t("Report / Block", "রিপোর্ট / ব্লক")}</span>
              </button>
            </header>

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-default)] bg-[var(--surface-tinted)] px-4 py-3 sm:px-5">
              <div className="flex min-w-0 items-center gap-2.5">
                {mutualPhoneConsent ? (
                  <Phone className="h-4 w-4 shrink-0 text-[var(--status-success-fg)]" aria-hidden="true" />
                ) : (
                  <Lock className="h-4 w-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
                )}
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[var(--color-heading)]">
                    {mutualPhoneConsent
                      ? t(`Phone shared: ${selectedDonor.revealedPhone}`, `ফোন নম্বর দৃশ্যমান: ${selectedDonor.revealedPhone}`)
                      : t(`Phone hidden (${selectedDonor.maskedPhone})`, `ফোন নম্বর গোপন (${selectedDonor.maskedPhone})`)}
                  </p>
                  <p className="text-[11px] text-[var(--color-muted)]">
                    {mutualPhoneConsent
                      ? t("Both participants have consented.", "উভয় পক্ষ সম্মতি দিয়েছেন।")
                      : t("Numbers stay hidden until both participants consent.", "উভয় পক্ষ সম্মতি না দেওয়া পর্যন্ত নম্বর গোপন থাকবে।")}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onTogglePhoneConsent(selectedDonor.id)}
                className="h-8 shrink-0 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 text-xs font-semibold text-[var(--color-heading)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
              >
                {conversation.requesterConsentToSharePhone
                  ? t("Hide my number", "আমার নম্বর গোপন করুন")
                  : t("Share my number", "আমার নম্বর শেয়ার করুন")}
              </button>
            </div>

            <div
              aria-live="polite"
              aria-label={t("Conversation messages", "কথোপকথনের বার্তা")}
              className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-[var(--surface-canvas)] px-4 py-5 sm:px-6"
            >
              <div className="mx-auto mb-4 flex max-w-md items-center justify-center gap-2 rounded-full border border-[var(--border-default)] bg-[var(--surface-card)] px-3 py-2 text-center text-[10px] text-[var(--color-muted)]">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[var(--status-success-fg)]" aria-hidden="true" />
                {t("Private, request-linked coordination. Phone numbers stay protected.", "ব্যক্তিগত অনুরোধ-সংযুক্ত সমন্বয়। ফোন নম্বর সুরক্ষিত থাকবে।")}
              </div>
              {conversation.messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "max-w-[84%] rounded-2xl px-4 py-3 text-sm shadow-[var(--shadow-xs)]",
                    message.sender === "system"
                      ? "mx-auto max-w-full border border-[var(--border-default)] bg-[var(--surface-card)] text-center text-xs text-[var(--color-muted)] shadow-none"
                      : message.sender === "requester"
                      ? "ml-auto rounded-br-md bg-[var(--color-primary)] text-[var(--color-on-primary)]"
                      : "mr-auto rounded-bl-md border border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--color-heading)]"
                  )}
                >
                  {message.sender !== "system" ? (
                    <p className={cn("mb-1 text-[10px] font-semibold", message.sender === "requester" ? "text-[var(--color-on-primary)]/75" : "text-[var(--color-muted)]")}>
                      {message.senderLabel} · {formatDateTime(message.timestamp)}
                    </p>
                  ) : null}
                  <p className="leading-relaxed">{message.text}</p>
                </div>
              ))}
            </div>

            <footer className="border-t border-[var(--border-default)] bg-[var(--surface-card)] px-4 py-3 sm:px-5">
              <div className="mb-2 flex flex-wrap gap-1.5">
                {QUICK_REPLIES.map((reply) => {
                  const label = t(reply.en, reply.bn);
                  return (
                    <button
                      key={reply.en}
                      type="button"
                      onClick={() => onSendMessage(selectedDonor.id, label)}
                      className="rounded-full border border-[var(--border-default)] bg-[var(--surface-elevated)] px-2.5 py-1.5 text-[10px] font-medium text-[var(--color-body)] transition-colors hover:border-[var(--color-primary)]/50 hover:text-[var(--color-primary)]"
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
              <form onSubmit={handleSubmit} className="flex items-center gap-2">
                <label htmlFor="private-connect-message" className="sr-only">
                  {t("Write a message", "বার্তা লিখুন")}
                </label>
                <input
                  id="private-connect-message"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder={t("Write a coordination message…", "সমন্বয়ের জন্য বার্তা লিখুন…")}
                  className="h-11 min-w-0 flex-1 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3.5 text-sm text-[var(--color-heading)] placeholder:text-[var(--color-muted)] focus:border-[var(--focus-ring)] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!draft.trim()}
                  className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-[var(--color-on-primary)] transition-colors hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">{t("Send", "পাঠান")}</span>
                </button>
              </form>
            </footer>
          </>
        ) : (
          <div className="flex h-full min-h-[420px] flex-col items-center justify-center px-6 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--surface-tinted)] text-[var(--color-primary)]">
              <MessageSquareLock className="h-7 w-7" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-base font-bold text-[var(--color-heading)]">
              {threads.length
                ? t("Select a conversation", "একটি কথোপকথন বেছে নিন")
                : t("Your inbox is ready", "আপনার ইনবক্স প্রস্তুত")}
            </h3>
            <p className="mt-1 max-w-sm text-sm text-[var(--color-muted)]">
              {threads.length
                ? t("Choose a donor from the list to view messages and continue coordination.", "বার্তা দেখতে এবং সমন্বয় চালিয়ে যেতে তালিকা থেকে একজন দাতা বেছে নিন।")
                : t("When you open a private chat from a donor match, it will appear here.", "দাতার তালিকা থেকে প্রাইভেট চ্যাট খুললে সেটি এখানে দেখা যাবে।")}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
