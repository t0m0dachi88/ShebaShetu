"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createInitialDemoState } from "@/data/mock-data";
import {
  DONOR_COOLDOWN_DAYS,
  addMedicineToInventory,
  adjustInventoryStock,
  approveDigitizedRegisterRows,
  cancelReservation,
  completeReservationCollection,
  confirmReservation,
  createReservationRequest,
  recordOfflineSale,
  rejectReservation,
  respondToManualStockRequest,
  submitManualStockRequest,
  updatePharmacySubscriptionTier,
  type OperationResult,
} from "@/lib/business-rules";
import type {
  BloodGroup,
  BloodRequestStatus,
  PrivateConnectConversation,
  DemoState,
  Medicine,
  RegisterDraftRow,
  SaleChannel,
  SubscriptionTierId,
} from "@/types/shebasetu";
import {
  createPrivateConnectSystemMessage,
  getPrivateConnectConversations,
  syncLegacyActiveConversation,
} from "@/lib/private-connect";

const STORAGE_KEY = "shebasetu_demo_state_v1";

export type ToastMessage = {
  id: string;
  title: string;
  tone: "success" | "warning" | "danger" | "info";
};

type DemoContextValue = {
  state: DemoState;
  hydrated: boolean;
  toasts: ToastMessage[];
  pushToast: (title: string, tone?: ToastMessage["tone"]) => void;
  dismissToast: (id: string) => void;
  setActivePharmacy: (pharmacyId: string, silent?: boolean) => void;
  registerNewPharmacy: (params: {
    name: string;
    area: string;
    responsiblePharmacist: string;
    licenseCode: string;
  }) => string;
  resetDemo: () => void;
  markNotificationsRead: (audience: "customer" | "pharmacy") => void;
  /* Pharma Actions */
  requestReservation: (params: {
    customerName?: string;
    pharmacyId: string;
    medicineId: string;
    quantity: number;
    unitPrice?: number;
    availabilitySource: "digital" | "manual_confirmed";
  }) => OperationResult;
  confirmPendingReservation: (
    reservationId: string,
    actor?: string
  ) => OperationResult;
  rejectPendingReservation: (
    reservationId: string,
    reason?: string
  ) => OperationResult;
  cancelExistingReservation: (
    reservationId: string,
    cancelledBy: "customer" | "pharmacy",
    markAsFailedUncollected?: boolean
  ) => OperationResult;
  collectConfirmedReservation: (
    reservationId: string,
    staffName: string
  ) => OperationResult;
  submitManualCheck: (params: {
    customerName?: string;
    pharmacyId: string;
    medicineId: string;
    requestedQuantity: number;
    requestType: "manual_check" | "smart_request";
  }) => OperationResult;
  respondManualCheck: (params: {
    requestId: string;
    available: boolean;
    confirmedQty?: number;
    confirmedUnitPrice?: number;
    staffName: string;
    note?: string;
  }) => OperationResult;
  recordCounterSale: (params: {
    pharmacyId: string;
    medicineId: string;
    quantity: number;
    channel: Extract<SaleChannel, "offline_barcode" | "offline_qr">;
    staffName: string;
  }) => OperationResult;
  adjustStock: (params: {
    inventoryId: string;
    deltaAvailable: number;
    newPrice?: number;
    newLowStockThreshold?: number;
    newExpiryDate?: string;
    actor: string;
    reason: string;
  }) => OperationResult;
  addMedicine: (params: {
    pharmacyId: string;
    name: string;
    genericName: string;
    strength: string;
    dosageForm: Medicine["dosageForm"];
    packLabel: string;
    manufacturer: string;
    sku: string;
    batchNumber: string;
    price: number;
    availableStock: number;
    lowStockThreshold: number;
    expiryDate: string;
    requiresPrescriptionReview: boolean;
    actor: string;
  }) => OperationResult;
  approveRegisterDigitisation: (params: {
    pharmacyId: string;
    rows: RegisterDraftRow[];
    physicalShelfVerified: boolean;
    actor: string;
  }) => OperationResult;
  switchSubscriptionTier: (
    pharmacyId: string,
    tier: SubscriptionTierId
  ) => OperationResult;
  /* Blood Community Preview Actions */
  registerUserAsBloodDonor: (params: {
    userId: string;
    displayName: string;
    bloodGroup: BloodGroup;
    verificationSource: "Facility-verified" | "Self-reported";
    generalArea: string;
    lastSelfReportedDonation?: string;
    phoneNumber: string;
  }) => void;
  updateDonorAvailability: (
    donorId: string,
    status: "Available for requests" | "Temporarily unavailable" | "Taking a break" | "Inactive"
  ) => void;
  donorRespondToRequest: (donorId: string, accept: boolean) => void;
  simulateDonorCooldownDays: (donorId: string, days: number) => void;
  createBloodRequest: (params: {
    bloodGroup: BloodGroup;
    component: string;
    unitsRequired: number;
    hospitalName: string;
    hospitalArea: string;
  }) => void;
  selectActiveBloodDonor: (donorId: string) => void;
  toggleHospitalBloodVerification: () => void;
  toggleRequesterPhoneConsent: (donorId?: string) => void;
  sendPrivateConnectMessage: (text: string, donorId?: string) => void;
  updateBloodRequestStatus: (status: BloodRequestStatus) => void;
  recordHospitalVerifiedDonation: (donorId: string) => void;
  verifyPharmacyCredentials: (pharmacyId: string) => void;
};

const DemoContext = createContext<DemoContextValue | null>(null);

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DemoState>(() => createInitialDemoState());
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as DemoState;
        if (parsed && Array.isArray(parsed.pharmacies) && Array.isArray(parsed.inventory)) {
          setState(parsed);
        }
      }
    } catch {
      // Ignore corrupted local storage and keep fresh initial demo state
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in private browsing
    }
  }, [state, hydrated]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (title: string, tone: ToastMessage["tone"] = "info") => {
      const id = `tst-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => {
        const next = [...prev, { id, title, tone }];
        // Keep the active toast and the most recent queued messages.
        return next.length <= 8 ? next : [next[0], ...next.slice(-7)];
      });
    },
    []
  );

  const applyResult = useCallback(
    (
      compute: (prev: DemoState, nowIso: string) => OperationResult
    ): OperationResult => {
      const nowIso = new Date().toISOString();
      const res = compute(stateRef.current, nowIso);
      if (res.ok) {
        stateRef.current = res.state;
        setState(res.state);
        pushToast(res.message, "success");
      } else {
        pushToast(res.error, "danger");
      }
      return res;
    },
    [pushToast]
  );

  const setActivePharmacy = useCallback(
    (pharmacyId: string, silent = false) => {
      setState((prev) => {
        if (prev.activePharmacyId === pharmacyId) return prev;
        return { ...prev, activePharmacyId: pharmacyId };
      });
      if (!silent) {
        const found = stateRef.current.pharmacies.find((p) => p.id === pharmacyId);
        if (found) {
          pushToast(`Switched pharmacy workspace to ${found.name}.`, "info");
        }
      }
    },
    [pushToast]
  );

  const registerNewPharmacy: DemoContextValue["registerNewPharmacy"] = useCallback(
    (params) => {
      const newId = `pharma-custom-${Date.now()}`;
      setState((prev) => {
        const nextPharmacy = {
          id: newId,
          name: params.name,
          banglaName: params.name,
          area: `${params.area} (Demo Area)`,
          distanceKm: 1.4,
          inventoryMode: "manual_transition" as const,
          verificationStatus: "under_review" as const,
          onboardingWeek: 1,
          licenseCode: params.licenseCode,
          responsiblePharmacist: params.responsiblePharmacist,
          subscriptionTier: "basic" as const,
          hours: "9:00 AM – 10:30 PM",
          staffAccounts: [
            {
              id: `stf-${Date.now()}`,
              name: params.responsiblePharmacist,
              role: "Owner & Responsible Pharmacist",
            },
          ],
        };
        const nextState = {
          ...prev,
          activePharmacyId: newId,
          pharmacies: [nextPharmacy, ...prev.pharmacies],
        };
        stateRef.current = nextState;
        return nextState;
      });
      return newId;
    },
    []
  );

  const resetDemo = useCallback(() => {
    const fresh = createInitialDemoState();
    setState(fresh);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage error
    }
    pushToast(
      "Demo reset complete. All sample pharmacies, stock counts, and reservations restored.",
      "info"
    );
  }, [pushToast]);

  const markNotificationsRead = useCallback(
    (audience: "customer" | "pharmacy") => {
      setState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
          n.audience === audience ? { ...n, read: true } : n
        ),
      }));
    },
    []
  );

  const requestReservation: DemoContextValue["requestReservation"] = useCallback(
    (params) =>
      applyResult((prev, timestamp) =>
        createReservationRequest(prev, { ...params, timestamp })
      ),
    [applyResult]
  );

  const confirmPendingReservation: DemoContextValue["confirmPendingReservation"] =
    useCallback(
      (reservationId, actor) =>
        applyResult((prev, timestamp) =>
          confirmReservation(prev, { reservationId, actor, timestamp })
        ),
      [applyResult]
    );

  const rejectPendingReservation: DemoContextValue["rejectPendingReservation"] =
    useCallback(
      (reservationId, reason) =>
        applyResult((prev, timestamp) =>
          rejectReservation(prev, { reservationId, reason, timestamp })
        ),
      [applyResult]
    );

  const cancelExistingReservation: DemoContextValue["cancelExistingReservation"] =
    useCallback(
      (reservationId, cancelledBy, markAsFailedUncollected) =>
        applyResult((prev, timestamp) =>
          cancelReservation(prev, {
            reservationId,
            cancelledBy,
            markAsFailedUncollected,
            timestamp,
          })
        ),
      [applyResult]
    );

  const collectConfirmedReservation: DemoContextValue["collectConfirmedReservation"] =
    useCallback(
      (reservationId, staffName) =>
        applyResult((prev, timestamp) =>
          completeReservationCollection(prev, {
            reservationId,
            staffName,
            timestamp,
          })
        ),
      [applyResult]
    );

  const submitManualCheck: DemoContextValue["submitManualCheck"] = useCallback(
    (params) =>
      applyResult((prev, timestamp) =>
        submitManualStockRequest(prev, { ...params, timestamp })
      ),
    [applyResult]
  );

  const respondManualCheck: DemoContextValue["respondManualCheck"] = useCallback(
    (params) =>
      applyResult((prev, timestamp) =>
        respondToManualStockRequest(prev, { ...params, timestamp })
      ),
    [applyResult]
  );

  const recordCounterSale: DemoContextValue["recordCounterSale"] = useCallback(
    (params) =>
      applyResult((prev, timestamp) =>
        recordOfflineSale(prev, { ...params, timestamp })
      ),
    [applyResult]
  );

  const adjustStock: DemoContextValue["adjustStock"] = useCallback(
    (params) =>
      applyResult((prev, timestamp) =>
        adjustInventoryStock(prev, { ...params, timestamp })
      ),
    [applyResult]
  );

  const addMedicine: DemoContextValue["addMedicine"] = useCallback(
    (params) =>
      applyResult((prev, timestamp) =>
        addMedicineToInventory(prev, { ...params, timestamp })
      ),
    [applyResult]
  );

  const approveRegisterDigitisation: DemoContextValue["approveRegisterDigitisation"] =
    useCallback(
      (params) =>
        applyResult((prev, timestamp) =>
          approveDigitizedRegisterRows(prev, { ...params, timestamp })
        ),
      [applyResult]
    );

  const switchSubscriptionTier: DemoContextValue["switchSubscriptionTier"] =
    useCallback(
      (pharmacyId, tier) =>
        applyResult((prev) =>
          updatePharmacySubscriptionTier(prev, { pharmacyId, tier })
        ),
      [applyResult]
    );

  const registerUserAsBloodDonor: DemoContextValue["registerUserAsBloodDonor"] =
    useCallback(
      (params) => {
        const cleanedPhone = params.phoneNumber.trim() || "+880 1711-004812";
        const masked =
          cleanedPhone.length >= 4
            ? `+880 17••-••${cleanedPhone.slice(-4)}`
            : "+880 17••-••4812";
        const donorId = `dnr-usr-${params.userId}`;
        const registeredAt = Date.now();
        const donationTimestamp = params.lastSelfReportedDonation
          ? Date.parse(params.lastSelfReportedDonation)
          : Number.NaN;
        const daysDiff = Number.isFinite(donationTimestamp)
          ? Math.max(
              0,
              Math.floor((registeredAt - donationTimestamp) / (1000 * 60 * 60 * 24))
            )
          : undefined;
        const inCooldown =
          typeof daysDiff === "number" && daysDiff < DONOR_COOLDOWN_DAYS;
        const newDonor = {
          id: donorId,
          userId: params.userId,
          displayName: params.displayName,
          bloodGroup: params.bloodGroup,
          verificationSource: params.verificationSource,
          generalArea: `${params.generalArea} (Approximate)`,
          distanceKm: 0.9,
          availabilityStatus: inCooldown
            ? ("Temporarily unavailable" as const)
            : ("Available for requests" as const),
          daysSinceLastDonation: daysDiff,
          lastSelfReportedDonation: params.lastSelfReportedDonation || undefined,
          donationHistory: params.lastSelfReportedDonation
            ? [
                {
                  id: `dh-usr-${registeredAt}`,
                  date: params.lastSelfReportedDonation,
                  facility:
                    params.verificationSource === "Facility-verified"
                      ? "Authorized Transfusion Facility (Demo)"
                      : "Self-Reported Community Donation",
                  verified: params.verificationSource === "Facility-verified",
                },
              ]
            : [],
          willingToCommunicate: !inCooldown,
          maskedPhone: masked,
          revealedPhone: `${cleanedPhone} (Demo)`,
        };
        setState((prev) => {
          const exists = prev.bloodDonors.some((d) => d.userId === params.userId);
          return {
            ...prev,
            bloodDonors: exists
              ? prev.bloodDonors.map((d) =>
                  d.userId === params.userId ? { ...d, ...newDonor } : d
                )
              : [newDonor, ...prev.bloodDonors],
          };
        });
        pushToast(
          `You are now registered as a voluntary ${params.bloodGroup} blood donor! Your phone stays private by default.`,
          "success"
        );
      },
      [pushToast]
    );

  const updateDonorAvailability: DemoContextValue["updateDonorAvailability"] =
    useCallback(
      (donorId, status) => {
        setState((prev) => ({
          ...prev,
          bloodDonors: prev.bloodDonors.map((d) =>
            d.id === donorId
              ? {
                  ...d,
                  availabilityStatus: status,
                  willingToCommunicate: status === "Available for requests",
                }
              : d
          ),
        }));
        pushToast(`Donor availability updated to "${status}".`, "info");
      },
      [pushToast]
    );

  const donorRespondToRequest: DemoContextValue["donorRespondToRequest"] =
    useCallback(
      (donorId, accept) => {
        const nowIso = new Date().toISOString();
        setState((prev) => {
          const donor = prev.bloodDonors.find((d) => d.id === donorId);
          if (!donor || !accept) return prev;

          const request = prev.bloodRequest;
          const conversations = getPrivateConnectConversations(request);
          const existing = conversations.find((conversation) => conversation.donorId === donor.id);
          const baseConversation: PrivateConnectConversation = existing ?? {
            id: `${request.id}:${donor.id}`,
            requestId: request.id,
            donorId: donor.id,
            requesterConsentToSharePhone: false,
            donorConsentToSharePhone: true,
            messages: [
              createPrivateConnectSystemMessage(
                `Private coordination opened for request ${request.referenceCode}. Phone numbers remain hidden unless both sides explicitly consent.`,
                nowIso
              ),
            ],
            createdAt: nowIso,
            updatedAt: nowIso,
          };
          const donorMessage = {
            id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            sender: "donor" as const,
            senderLabel: `${donor.displayName} (Voluntary Donor)`,
            text: "I am willing to help coordinate for this request. Let's confirm timing at the hospital transfusion desk via Private Connect.",
            timestamp: nowIso,
          };
          const updatedConversation: PrivateConnectConversation = {
            ...baseConversation,
            messages: [...baseConversation.messages, donorMessage],
            updatedAt: nowIso,
          };
          const nextConversations = [
            ...conversations.filter((conversation) => conversation.donorId !== donor.id),
            updatedConversation,
          ];

          return {
            ...prev,
            bloodRequest: {
              ...syncLegacyActiveConversation(request, nextConversations, donor.id),
              status: "Coordination underway",
            },
          };
        });
        pushToast(
          accept
            ? "You offered to help! Request-linked Private Connect chat is now open."
            : "Request declined — donors can always decline without penalty.",
          accept ? "success" : "info"
        );
      },
      [pushToast]
    );

  const createBloodRequest: DemoContextValue["createBloodRequest"] =
    useCallback(
      (params) => {
        const nowIso = new Date().toISOString();
        const refCode = `BLD-2026-${Math.floor(100 + Math.random() * 899)}`;
        setState((prev) => {
          const matchingDonor =
            prev.bloodDonors.find(
              (d) =>
                d.bloodGroup === params.bloodGroup &&
                d.availabilityStatus === "Available for requests"
            ) ?? prev.bloodDonors[0];
          const requestId = `req-${Date.now()}`;
          const initialMessage = createPrivateConnectSystemMessage(
            `Request ${refCode} created (${params.unitsRequired} unit(s) of ${params.bloodGroup} ${params.component}). Matching nearby consenting donors and blood banks while hospital verification is pending.`,
            nowIso
          );
          const initialConversation: PrivateConnectConversation = {
            id: `${requestId}:${matchingDonor.id}`,
            requestId,
            donorId: matchingDonor.id,
            requesterConsentToSharePhone: false,
            donorConsentToSharePhone: true,
            messages: [initialMessage],
            createdAt: nowIso,
            updatedAt: nowIso,
          };

          return {
            ...prev,
            bloodRequest: {
              id: requestId,
              referenceCode: refCode,
              bloodGroup: params.bloodGroup,
              component: params.component,
              unitsRequired: params.unitsRequired,
              hospitalName: params.hospitalName.trim() || "Dhaka Medical College Hospital (Demo)",
              hospitalArea: params.hospitalArea.trim() || "Dhaka",
              verificationStatus: "Verification pending",
              status: "Verification pending",
              activeDonorId: matchingDonor.id,
              requesterConsentToSharePhone: false,
              donorConsentToSharePhone: true,
              createdAt: nowIso,
              messages: [initialMessage],
              conversations: [initialConversation],
            },
          };
        });
        pushToast(
          `Created blood request ${refCode} (${params.bloodGroup}). Labelled 'Verification pending' until hospital confirms.`,
          "success"
        );
      },
      [pushToast]
    );

  const selectActiveBloodDonor = useCallback((donorId: string) => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const donor = prev.bloodDonors.find((item) => item.id === donorId);
      if (!donor) return prev;

      const request = prev.bloodRequest;
      const conversations = getPrivateConnectConversations(request);
      let conversation = conversations.find((item) => item.donorId === donorId);
      let nextConversations = conversations;

      if (!conversation) {
        conversation = {
          id: `${request.id}:${donorId}`,
          requestId: request.id,
          donorId,
          requesterConsentToSharePhone: false,
          donorConsentToSharePhone: true,
          messages: [
            createPrivateConnectSystemMessage(
              `Private coordination opened with ${donor.displayName.replace(" (Consenting Voluntary Donor)", "")} for request ${request.referenceCode}. Phone numbers remain hidden unless both sides explicitly consent.`,
              nowIso
            ),
          ],
          createdAt: nowIso,
          updatedAt: nowIso,
        };
        nextConversations = [...conversations, conversation];
      }

      return {
        ...prev,
        bloodRequest: syncLegacyActiveConversation(request, nextConversations, donorId),
      };
    });
  }, []);

  const toggleHospitalBloodVerification = useCallback(() => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const nextVerified =
        prev.bloodRequest.verificationStatus !== "Hospital-verified";
      return {
        ...prev,
        bloodRequest: {
          ...prev.bloodRequest,
          verificationStatus: nextVerified
            ? "Hospital-verified"
            : "Verification pending",
          verifiedBy: nextVerified
            ? "Duty Medical Officer — City General Teaching Hospital (Demo)"
            : undefined,
          verifiedAt: nextVerified ? nowIso : undefined,
        },
      };
    });
    pushToast(
      "Updated simulated hospital verification state on emergency blood request.",
      "info"
    );
  }, [pushToast]);

  const toggleRequesterPhoneConsent = useCallback((donorId?: string) => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const request = prev.bloodRequest;
      const targetDonorId = donorId ?? request.activeDonorId;
      const donor = prev.bloodDonors.find((item) => item.id === targetDonorId);
      if (!donor) return prev;

      const conversations = getPrivateConnectConversations(request);
      let conversation = conversations.find((item) => item.donorId === targetDonorId);
      if (!conversation) {
        conversation = {
          id: `${request.id}:${targetDonorId}`,
          requestId: request.id,
          donorId: targetDonorId,
          requesterConsentToSharePhone: false,
          donorConsentToSharePhone: true,
          messages: [],
          createdAt: nowIso,
          updatedAt: nowIso,
        };
      }

      const nextConsent = !conversation.requesterConsentToSharePhone;
      const systemMessage = createPrivateConnectSystemMessage(
        nextConsent
          ? "Requester enabled phone-sharing consent. Phone numbers are visible only when both participants have explicitly consented."
          : "Requester withdrew phone-sharing consent. Phone numbers are hidden again.",
        nowIso
      );
      const updatedConversation: PrivateConnectConversation = {
        ...conversation,
        requesterConsentToSharePhone: nextConsent,
        messages: [...conversation.messages, systemMessage],
        updatedAt: nowIso,
      };
      const nextConversations = [
        ...conversations.filter((item) => item.donorId !== targetDonorId),
        updatedConversation,
      ];

      return {
        ...prev,
        bloodRequest: syncLegacyActiveConversation(request, nextConversations, targetDonorId),
      };
    });
    pushToast("Updated mutual-consent phone visibility setting.", "success");
  }, [pushToast]);

  const sendPrivateConnectMessage = useCallback(
    (text: string, donorId?: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const nowIso = new Date().toISOString();
      setState((prev) => {
        const request = prev.bloodRequest;
        const targetDonorId = donorId ?? request.activeDonorId;
        const donor = prev.bloodDonors.find((item) => item.id === targetDonorId);
        if (!donor) return prev;

        const conversations = getPrivateConnectConversations(request);
        let conversation = conversations.find((item) => item.donorId === targetDonorId);
        if (!conversation) {
          conversation = {
            id: `${request.id}:${targetDonorId}`,
            requestId: request.id,
            donorId: targetDonorId,
            requesterConsentToSharePhone: false,
            donorConsentToSharePhone: true,
            messages: [],
            createdAt: nowIso,
            updatedAt: nowIso,
          };
        }
        const message = {
          id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          sender: "requester" as const,
          senderLabel: "Patient Caregiver (Demo Requester)",
          text: trimmed,
          timestamp: nowIso,
        };
        const updatedConversation: PrivateConnectConversation = {
          ...conversation,
          messages: [...conversation.messages, message],
          updatedAt: nowIso,
        };
        const nextConversations = [
          ...conversations.filter((item) => item.donorId !== targetDonorId),
          updatedConversation,
        ];

        return {
          ...prev,
          bloodRequest: syncLegacyActiveConversation(request, nextConversations, targetDonorId),
        };
      });
      pushToast("Sent coordination message in Private Connect.", "info");
    },
    [pushToast]
  );

  const updateBloodRequestStatus = useCallback(
    (status: BloodRequestStatus) => {
      setState((prev) => ({
        ...prev,
        bloodRequest: {
          ...prev.bloodRequest,
          status,
        },
      }));
      pushToast(`Updated demo blood request status to "${status}".`, "info");
    },
    [pushToast]
  );

  const simulateDonorCooldownDays: DemoContextValue["simulateDonorCooldownDays"] =
    useCallback((donorId, days) => {
      const clamped = Math.max(0, Math.min(365, Math.round(days)));
      const inCooldown = clamped < DONOR_COOLDOWN_DAYS;
      const refMs = new Date("2026-12-05T00:00:00Z").getTime();
      const simulatedLastDate = new Date(
        refMs - clamped * 24 * 60 * 60 * 1000
      )
        .toISOString()
        .slice(0, 10);
      const simulatedUntilDate = inCooldown
        ? new Date(
            refMs + (DONOR_COOLDOWN_DAYS - clamped) * 24 * 60 * 60 * 1000
          )
            .toISOString()
            .slice(0, 10)
        : undefined;

      setState((prev) => ({
        ...prev,
        bloodDonors: prev.bloodDonors.map((d) =>
          d.id === donorId
            ? {
                ...d,
                daysSinceLastDonation: clamped,
                cooldownUntil: simulatedUntilDate,
                availabilityStatus: inCooldown
                  ? "Temporarily unavailable"
                  : "Available for requests",
                willingToCommunicate: !inCooldown,
                lastVerifiedDonation: d.lastVerifiedDonation
                  ? { ...d.lastVerifiedDonation, date: simulatedLastDate }
                  : undefined,
                lastSelfReportedDonation: d.lastVerifiedDonation
                  ? d.lastSelfReportedDonation
                  : simulatedLastDate,
              }
            : d
        ),
      }));
    }, []);

  const recordHospitalVerifiedDonation = useCallback(
    (donorId: string) => {
      setState((prev) => ({
        ...prev,
        bloodDonors: prev.bloodDonors.map((d) =>
          d.id === donorId
            ? {
                ...d,
                verificationSource: "Facility-verified" as const,
                availabilityStatus: "Temporarily unavailable" as const,
                daysSinceLastDonation: 0,
                cooldownUntil: "2027-04-04",
                willingToCommunicate: false,
                lastVerifiedDonation: {
                  date: "2026-12-05",
                  facility:
                    "City General Teaching Hospital — Authorized Transfusion Desk (Demo)",
                },
                donationHistory: [
                  {
                    id: `dh-hosp-${Date.now()}`,
                    date: "2026-12-05",
                    facility:
                      "City General Teaching Hospital — Authorized Transfusion Desk (Demo)",
                    verified: true,
                  },
                  ...(d.donationHistory ?? []),
                ],
              }
            : d
        ),
        bloodRequest: {
          ...prev.bloodRequest,
          status: "Fulfilled",
          verificationStatus: "Hospital-verified",
          verifiedBy:
            prev.bloodRequest.verifiedBy ??
            "Duty Medical Officer — City General Teaching Hospital (Demo)",
        },
      }));
      pushToast(
        "Facility confirmed donation: marked request Fulfilled and applied 4-month (120-day) donor health cooldown.",
        "success"
      );
    },
    [pushToast]
  );

  const verifyPharmacyCredentials = useCallback(
    (pharmacyId: string) => {
      setState((prev) => ({
        ...prev,
        pharmacies: prev.pharmacies.map((p) =>
          p.id === pharmacyId
            ? { ...p, verificationStatus: "verified" as const }
            : p
        ),
      }));
      pushToast(
        "Approved pharmacy licence & responsible-pharmacist credentials in demo state.",
        "success"
      );
    },
    [pushToast]
  );

  const value = useMemo<DemoContextValue>(
    () => ({
      state,
      hydrated,
      toasts,
      pushToast,
      dismissToast,
      setActivePharmacy,
      registerNewPharmacy,
      resetDemo,
      markNotificationsRead,
      requestReservation,
      confirmPendingReservation,
      rejectPendingReservation,
      cancelExistingReservation,
      collectConfirmedReservation,
      submitManualCheck,
      respondManualCheck,
      recordCounterSale,
      adjustStock,
      addMedicine,
      approveRegisterDigitisation,
      switchSubscriptionTier,
      registerUserAsBloodDonor,
      updateDonorAvailability,
      donorRespondToRequest,
      simulateDonorCooldownDays,
      createBloodRequest,
      selectActiveBloodDonor,
      toggleHospitalBloodVerification,
      toggleRequesterPhoneConsent,
      sendPrivateConnectMessage,
      updateBloodRequestStatus,
      recordHospitalVerifiedDonation,
      verifyPharmacyCredentials,
    }),
    [
      state,
      hydrated,
      toasts,
      pushToast,
      dismissToast,
      setActivePharmacy,
      registerNewPharmacy,
      resetDemo,
      markNotificationsRead,
      requestReservation,
      confirmPendingReservation,
      rejectPendingReservation,
      cancelExistingReservation,
      collectConfirmedReservation,
      submitManualCheck,
      respondManualCheck,
      recordCounterSale,
      adjustStock,
      addMedicine,
      approveRegisterDigitisation,
      switchSubscriptionTier,
      registerUserAsBloodDonor,
      updateDonorAvailability,
      donorRespondToRequest,
      simulateDonorCooldownDays,
      createBloodRequest,
      selectActiveBloodDonor,
      toggleHospitalBloodVerification,
      toggleRequesterPhoneConsent,
      sendPrivateConnectMessage,
      updateBloodRequestStatus,
      recordHospitalVerifiedDonation,
      verifyPharmacyCredentials,
    ]
  );

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) {
    throw new Error("useDemo must be used within a DemoProvider");
  }
  return ctx;
}
