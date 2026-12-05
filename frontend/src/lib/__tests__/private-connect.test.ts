import { describe, expect, it } from "vitest";
import {
  getPrivateConnectConversations,
  syncLegacyActiveConversation,
} from "@/lib/private-connect";
import type { BloodEmergencyRequest, PrivateConnectConversation } from "@/types/shebasetu";

const baseRequest: BloodEmergencyRequest = {
  id: "request-1",
  referenceCode: "BLD-2026-101",
  bloodGroup: "O+",
  component: "Packed Red Cells (PRBC)",
  unitsRequired: 2,
  hospitalName: "Demo Hospital",
  hospitalArea: "Dhanmondi",
  verificationStatus: "Verification pending",
  status: "Coordination underway",
  activeDonorId: "donor-1",
  requesterConsentToSharePhone: false,
  donorConsentToSharePhone: true,
  createdAt: "2026-12-05T10:00:00.000Z",
  messages: [
    {
      id: "message-1",
      sender: "system",
      senderLabel: "ShebaSetu Private Connect",
      text: "Legacy conversation",
      timestamp: "2026-12-05T10:01:00.000Z",
    },
  ],
};

describe("Private Connect inbox data", () => {
  it("adapts previously saved single-chat state into one inbox thread", () => {
    const [thread] = getPrivateConnectConversations(baseRequest);

    expect(thread.donorId).toBe("donor-1");
    expect(thread.messages).toHaveLength(1);
    expect(thread.messages[0].text).toBe("Legacy conversation");
  });

  it("keeps each donor conversation separate", () => {
    const first: PrivateConnectConversation = {
      id: "request-1:donor-1",
      requestId: "request-1",
      donorId: "donor-1",
      requesterConsentToSharePhone: false,
      donorConsentToSharePhone: true,
      messages: [{ ...baseRequest.messages[0], text: "Message for donor one" }],
      createdAt: baseRequest.createdAt,
      updatedAt: baseRequest.createdAt,
    };
    const second: PrivateConnectConversation = {
      ...first,
      id: "request-1:donor-2",
      donorId: "donor-2",
      messages: [{ ...baseRequest.messages[0], id: "message-2", text: "Message for donor two" }],
    };
    const request = { ...baseRequest, conversations: [first, second] };
    const threads = getPrivateConnectConversations(request);

    expect(threads).toHaveLength(2);
    expect(threads[0].messages[0].text).toBe("Message for donor one");
    expect(threads[1].messages[0].text).toBe("Message for donor two");
  });

  it("mirrors only the selected thread into legacy active-chat fields", () => {
    const first = getPrivateConnectConversations(baseRequest)[0];
    const second: PrivateConnectConversation = {
      ...first,
      id: "request-1:donor-2",
      donorId: "donor-2",
      messages: [{ ...first.messages[0], id: "message-2", text: "Second donor thread" }],
    };
    const updated = syncLegacyActiveConversation(baseRequest, [first, second], "donor-2");

    expect(updated.activeDonorId).toBe("donor-2");
    expect(updated.messages[0].text).toBe("Second donor thread");
    expect(updated.conversations).toHaveLength(2);
    expect(updated.conversations?.[0].messages[0].text).toBe("Legacy conversation");
  });
});
