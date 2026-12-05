import type {
  BloodEmergencyRequest,
  PrivateConnectConversation,
  PrivateConnectMessage,
} from "@/types/shebasetu";

/**
 * Reads the new inbox model while remaining compatible with demo states saved
 * before conversations were stored separately per donor.
 */
export function getPrivateConnectConversations(
  request: BloodEmergencyRequest
): PrivateConnectConversation[] {
  if (Array.isArray(request.conversations)) return request.conversations;
  if (!request.activeDonorId) return [];

  const messages = request.messages ?? [];
  return [
    {
      id: `${request.id}:${request.activeDonorId}`,
      requestId: request.id,
      donorId: request.activeDonorId,
      requesterConsentToSharePhone: request.requesterConsentToSharePhone,
      donorConsentToSharePhone: request.donorConsentToSharePhone,
      messages,
      createdAt: request.createdAt,
      updatedAt: messages.at(-1)?.timestamp ?? request.createdAt,
    },
  ];
}

export function createPrivateConnectSystemMessage(
  text: string,
  timestamp: string
): PrivateConnectMessage {
  return {
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    sender: "system",
    senderLabel: "ShebaSetu Private Connect",
    text,
    timestamp,
  };
}

export function syncLegacyActiveConversation(
  request: BloodEmergencyRequest,
  conversations: PrivateConnectConversation[],
  donorId: string
): BloodEmergencyRequest {
  const active = conversations.find((conversation) => conversation.donorId === donorId);
  if (!active) return { ...request, conversations };

  return {
    ...request,
    conversations,
    activeDonorId: active.donorId,
    requesterConsentToSharePhone: active.requesterConsentToSharePhone,
    donorConsentToSharePhone: active.donorConsentToSharePhone,
    messages: active.messages,
  };
}
