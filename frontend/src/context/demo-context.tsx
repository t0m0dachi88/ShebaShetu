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
  DemoState,
  Medicine,
  RegisterDraftRow,
  SaleChannel,
  SubscriptionTierId,
} from "@/types/shebasetu";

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
  setActivePharmacy: (pharmacyId: string) => void;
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
  createBloodRequest: (params: {
    bloodGroup: BloodGroup;
    component: string;
    unitsRequired: number;
    hospitalName: string;
    hospitalArea: string;
  }) => void;
  selectActiveBloodDonor: (donorId: string) => void;
  toggleHospitalBloodVerification: () => void;
  toggleRequesterPhoneConsent: () => void;
  sendPrivateConnectMessage: (text: string) => void;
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
      setToasts((prev) => [...prev.slice(-3), { id, title, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4800);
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
    (pharmacyId: string) => {
      setState((prev) => ({ ...prev, activePharmacyId: pharmacyId }));
      const found = state.pharmacies.find((p) => p.id === pharmacyId);
      if (found) {
        pushToast(`Switched pharmacy workspace to ${found.name}.`, "info");
      }
    },
    [pushToast, state.pharmacies]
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
          return {
            ...prev,
            bloodRequest: {
              id: `req-${Date.now()}`,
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
              messages: [
                {
                  id: `msg-${Date.now()}`,
                  sender: "system",
                  senderLabel: "ShebaSetu Private Connect",
                  text: `Request ${refCode} created (${params.unitsRequired} unit(s) of ${params.bloodGroup} ${params.component}). Matching nearby consenting donors and blood banks while hospital verification is pending.`,
                  timestamp: nowIso,
                },
              ],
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
    setState((prev) => ({
      ...prev,
      bloodRequest: {
        ...prev.bloodRequest,
        activeDonorId: donorId,
      },
    }));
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

  const toggleRequesterPhoneConsent = useCallback(() => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const nextConsent = !prev.bloodRequest.requesterConsentToSharePhone;
      const sysMessage = {
        id: `msg-${Date.now()}`,
        sender: "system" as const,
        senderLabel: "ShebaSetu Private Connect",
        text: nextConsent
          ? "Mutual explicit consent reached (Requester + Donor). Verified phone numbers are now visible inside this request."
          : "Requester withdrew phone-sharing consent. Phone numbers are hidden again.",
        timestamp: nowIso,
      };
      return {
        ...prev,
        bloodRequest: {
          ...prev.bloodRequest,
          requesterConsentToSharePhone: nextConsent,
          messages: [...prev.bloodRequest.messages, sysMessage],
        },
      };
    });
    pushToast("Updated mutual-consent phone visibility setting.", "success");
  }, [pushToast]);

  const sendPrivateConnectMessage = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const nowIso = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        bloodRequest: {
          ...prev.bloodRequest,
          messages: [
            ...prev.bloodRequest.messages,
            {
              id: `msg-${Date.now()}`,
              sender: "requester",
              senderLabel: "Patient Caregiver (Demo Requester)",
              text: trimmed,
              timestamp: nowIso,
            },
          ],
        },
      }));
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
                cooldownUntil: "2027-03-05",
                willingToCommunicate: false,
                lastVerifiedDonation: {
                  date: "2026-12-05",
                  facility:
                    "City General Teaching Hospital — Authorized Transfusion Desk (Demo)",
                },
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
        "Facility confirmed donation: marked request Fulfilled and applied proposed 3-month donor cooldown.",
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
