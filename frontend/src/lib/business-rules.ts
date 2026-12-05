import type {
  BloodDonor,
  DemoNotification,
  DemoState,
  ManualStockRequest,
  Medicine,
  RegisterDraftRow,
  Reservation,
  SaleChannel,
  SaleTransaction,
  SimulatedAiRecommendation,
  StockAuditEntry,
  SubscriptionTierId,
} from "@/types/shebasetu";

export type OperationResult<T = DemoState> =
  | { ok: true; state: T; message: string }
  | { ok: false; state: T; error: string };

export function getStockHealthStatus(
  item: Pick<Medicine, "availableStock" | "lowStockThreshold">
): "in_stock" | "low_stock" | "out_of_stock" {
  if (item.availableStock <= 0) return "out_of_stock";
  if (item.availableStock <= item.lowStockThreshold) return "low_stock";
  return "in_stock";
}

export function isExpiringSoon(
  expiryIsoDate: string,
  referenceIsoDate = "2026-12-05"
): boolean {
  const exp = new Date(expiryIsoDate).getTime();
  const ref = new Date(referenceIsoDate).getTime();
  if (Number.isNaN(exp) || Number.isNaN(ref)) return false;
  const days = (exp - ref) / (1000 * 60 * 60 * 24);
  return days <= 90;
}

function makeId(prefix: string, seq: number): string {
  return `${prefix}-${String(seq).padStart(4, "0")}`;
}

/**
 * 1. Create a customer reservation request (pending).
 * Rule: A pending request NEVER reduces availableStock or physicalStock.
 */
export function createReservationRequest(
  state: DemoState,
  params: {
    customerName?: string;
    pharmacyId: string;
    medicineId: string;
    quantity: number;
    unitPrice?: number;
    availabilitySource: "digital" | "manual_confirmed";
    timestamp: string;
  }
): OperationResult {
  const { pharmacyId, medicineId, quantity, availabilitySource, timestamp } =
    params;

  if (!Number.isInteger(quantity) || quantity <= 0) {
    return {
      ok: false,
      state,
      error: "Select a whole quantity of at least 1 pack before requesting a reservation.",
    };
  }

  const pharmacy = state.pharmacies.find((p) => p.id === pharmacyId);
  if (!pharmacy) {
    return { ok: false, state, error: "Selected pharmacy was not found." };
  }

  const catalogueItem = state.catalogue.find((m) => m.id === medicineId);
  if (!catalogueItem) {
    return { ok: false, state, error: "Selected medicine was not found." };
  }

  const invItem = state.inventory.find(
    (item) => item.pharmacyId === pharmacyId && item.medicineId === medicineId
  );

  if (availabilitySource === "digital") {
    if (!invItem || invItem.availableStock < quantity) {
      return {
        ok: false,
        state,
        error: `Insufficient digital stock at ${pharmacy.name}. Reduce the quantity or choose another pharmacy.`,
      };
    }
  } else {
    const confirmedManual = state.manualRequests.find(
      (req) =>
        req.pharmacyId === pharmacyId &&
        req.medicineId === medicineId &&
        req.status === "available_confirmed"
    );
    if (!confirmedManual) {
      return {
        ok: false,
        state,
        error:
          "Manual stock confirmation is required from this pharmacy before submitting a reservation.",
      };
    }
    if (
      confirmedManual.confirmedAvailableQty !== undefined &&
      quantity > confirmedManual.confirmedAvailableQty
    ) {
      return {
        ok: false,
        state,
        error: `${pharmacy.name} confirmed up to ${confirmedManual.confirmedAvailableQty} pack(s). Adjust your quantity to continue.`,
      };
    }
  }

  const resolvedUnitPrice =
    params.unitPrice ?? invItem?.price ?? catalogueItem.indicativePriceBDT;
  const seq = state.reservations.length + 101;
  const reservationId = `RES-${seq}`;
  const pickupCode = `SS-${2400 + seq}`;

  const newReservation: Reservation = {
    id: reservationId,
    customerName: params.customerName?.trim() || "Tanvir Ahmed (Demo Customer)",
    customerPhoneMasked: "+880 17••-••4812",
    medicineId: catalogueItem.id,
    medicineName: catalogueItem.name,
    genericName: catalogueItem.genericName,
    strength: catalogueItem.strength,
    packLabel: catalogueItem.packLabel,
    pharmacyId: pharmacy.id,
    pharmacyName: pharmacy.name,
    pharmacyArea: pharmacy.area,
    quantity,
    unitPrice: resolvedUnitPrice,
    totalAmount: Number((resolvedUnitPrice * quantity).toFixed(2)),
    availabilitySource,
    status: "pending",
    stockReserved: false,
    stockConsumed: false,
    requiresPrescriptionReview: catalogueItem.requiresPrescriptionReview,
    pickupCode,
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  const pharmacyNotification: DemoNotification = {
    id: makeId("NTF", state.notifications.length + 1),
    audience: "pharmacy",
    title: `New reservation request (${reservationId})`,
    message: `${newReservation.customerName} requested ${quantity} × ${catalogueItem.name} for in-person pickup.`,
    tone: "info",
    createdAt: timestamp,
    read: false,
    relatedReservationId: reservationId,
  };

  return {
    ok: true,
    message: `Reservation ${reservationId} sent to ${pharmacy.name}. Stock will be held once the pharmacy confirms.`,
    state: {
      ...state,
      reservations: [newReservation, ...state.reservations],
      notifications: [pharmacyNotification, ...state.notifications],
    },
  };
}

/**
 * 2. Pharmacy confirms a pending reservation.
 * Rule: Checks availableStock >= quantity, moves quantity from availableStock to reservedStock,
 * leaves physicalStock unchanged, and prevents double reservation.
 */
export function confirmReservation(
  state: DemoState,
  params: {
    reservationId: string;
    actor?: string;
    timestamp: string;
  }
): OperationResult {
  const reservation = state.reservations.find(
    (r) => r.id === params.reservationId
  );
  if (!reservation) {
    return { ok: false, state, error: "Reservation record was not found." };
  }

  if (reservation.status !== "pending" || reservation.stockReserved) {
    return {
      ok: false,
      state,
      error: `Reservation ${reservation.id} is already ${reservation.status} and cannot be reserved again.`,
    };
  }

  let targetInventory = state.inventory.find(
    (i) =>
      i.pharmacyId === reservation.pharmacyId &&
      i.medicineId === reservation.medicineId
  );

  // If this came from a manual-transition pharmacy without an inventory row yet,
  // initialize its verified row from the confirmed manual stock check so stock rules stay consistent.
  let workingInventory = state.inventory;
  if (!targetInventory) {
    const manualCheck = state.manualRequests.find(
      (m) =>
        m.pharmacyId === reservation.pharmacyId &&
        m.medicineId === reservation.medicineId &&
        m.status === "available_confirmed"
    );
    const cat = state.catalogue.find((c) => c.id === reservation.medicineId);
    if (!manualCheck || !cat || !manualCheck.confirmedAvailableQty) {
      return {
        ok: false,
        state,
        error:
          "No verified stock record is available to reserve for this request.",
      };
    }
    const createdRow: Medicine = {
      id: `INV-${workingInventory.length + 201}`,
      pharmacyId: reservation.pharmacyId,
      medicineId: cat.id,
      name: cat.name,
      genericName: cat.genericName,
      strength: cat.strength,
      dosageForm: cat.dosageForm,
      packLabel: cat.packLabel,
      manufacturer: cat.manufacturer,
      sku: cat.sku,
      batchNumber: "MAN-VERIFIED",
      price: manualCheck.confirmedUnitPrice ?? reservation.unitPrice,
      availableStock: manualCheck.confirmedAvailableQty,
      reservedStock: 0,
      physicalStock: manualCheck.confirmedAvailableQty,
      lowStockThreshold: 5,
      expiryDate: "2027-08-30",
      lastUpdatedAt: params.timestamp,
      source: "digital_verified",
      requiresPrescriptionReview: cat.requiresPrescriptionReview,
    };
    workingInventory = [...workingInventory, createdRow];
    targetInventory = createdRow;
  }

  if (targetInventory.availableStock < reservation.quantity) {
    return {
      ok: false,
      state,
      error: `Cannot confirm ${reservation.id}: only ${targetInventory.availableStock} pack(s) available, but ${reservation.quantity} requested.`,
    };
  }

  const nextAvailable = targetInventory.availableStock - reservation.quantity;
  const nextReserved = targetInventory.reservedStock + reservation.quantity;
  const nextPhysical = targetInventory.physicalStock; // Physical stock unchanged until pickup!

  const updatedInventory = workingInventory.map((item) =>
    item.id === targetInventory!.id
      ? {
          ...item,
          availableStock: nextAvailable,
          reservedStock: nextReserved,
          physicalStock: nextPhysical,
          lastUpdatedAt: params.timestamp,
        }
      : item
  );

  const updatedReservations = state.reservations.map((r) =>
    r.id === reservation.id
      ? {
          ...r,
          status: "confirmed" as const,
          stockReserved: true,
          updatedAt: params.timestamp,
        }
      : r
  );

  const auditEntry: StockAuditEntry = {
    id: makeId("AUD", state.auditLog.length + 1),
    pharmacyId: reservation.pharmacyId,
    medicineId: reservation.medicineId,
    medicineName: reservation.medicineName,
    eventType: "reservation_confirmed",
    deltaAvailable: -reservation.quantity,
    deltaReserved: reservation.quantity,
    deltaPhysical: 0,
    afterAvailable: nextAvailable,
    afterReserved: nextReserved,
    afterPhysical: nextPhysical,
    actor: params.actor || "Pharmacy Counter Staff",
    note: `Confirmed ${reservation.id}; moved ${reservation.quantity} pack(s) from Available to Reserved.`,
    createdAt: params.timestamp,
  };

  const customerNotification: DemoNotification = {
    id: makeId("NTF", state.notifications.length + 1),
    audience: "customer",
    title: `Reservation confirmed — Ready for pickup (${reservation.id})`,
    message: `${reservation.pharmacyName} reserved ${reservation.quantity} × ${reservation.medicineName}. Show pickup code ${reservation.pickupCode} and pay ${reservation.totalAmount} BDT directly at the counter.`,
    tone: "success",
    createdAt: params.timestamp,
    read: false,
    relatedReservationId: reservation.id,
  };

  return {
    ok: true,
    message: `Confirmed ${reservation.id}. ${reservation.quantity} pack(s) moved to reserved stock.`,
    state: {
      ...state,
      inventory: updatedInventory,
      reservations: updatedReservations,
      auditLog: [auditEntry, ...state.auditLog],
      notifications: [customerNotification, ...state.notifications],
    },
  };
}

/**
 * 3. Pharmacy rejects a pending reservation.
 * Rule: Rejecting a pending request NEVER changes stock.
 */
export function rejectReservation(
  state: DemoState,
  params: {
    reservationId: string;
    reason?: string;
    timestamp: string;
  }
): OperationResult {
  const reservation = state.reservations.find(
    (r) => r.id === params.reservationId
  );
  if (!reservation) {
    return { ok: false, state, error: "Reservation record was not found." };
  }

  if (reservation.status !== "pending") {
    return {
      ok: false,
      state,
      error: `Only pending requests can be rejected (current status: ${reservation.status}).`,
    };
  }

  const reasonText =
    params.reason?.trim() ||
    "Shelf stock could not be verified for immediate pickup.";

  const updatedReservations = state.reservations.map((r) =>
    r.id === reservation.id
      ? {
          ...r,
          status: "rejected" as const,
          rejectionReason: reasonText,
          updatedAt: params.timestamp,
        }
      : r
  );

  const customerNotification: DemoNotification = {
    id: makeId("NTF", state.notifications.length + 1),
    audience: "customer",
    title: `Reservation unable to fulfill (${reservation.id})`,
    message: `${reservation.pharmacyName} could not confirm ${reservation.medicineName}: ${reasonText}`,
    tone: "danger",
    createdAt: params.timestamp,
    read: false,
    relatedReservationId: reservation.id,
  };

  return {
    ok: true,
    message: `Rejected ${reservation.id}. No inventory quantities were changed.`,
    state: {
      ...state,
      reservations: updatedReservations,
      notifications: [customerNotification, ...state.notifications],
    },
  };
}

/**
 * 4. Cancel a pending or confirmed reservation.
 * Rule:
 * - If pending (stockReserved === false): status becomes cancelled, no stock change.
 * - If confirmed (stockReserved === true): restores reservedStock back to availableStock ONCE,
 *   sets stockReserved = false, leaves physicalStock unchanged.
 */
export function cancelReservation(
  state: DemoState,
  params: {
    reservationId: string;
    cancelledBy: "customer" | "pharmacy";
    markAsFailedUncollected?: boolean;
    timestamp: string;
  }
): OperationResult {
  const reservation = state.reservations.find(
    (r) => r.id === params.reservationId
  );
  if (!reservation) {
    return { ok: false, state, error: "Reservation record was not found." };
  }

  if (reservation.status !== "pending" && reservation.status !== "confirmed") {
    return {
      ok: false,
      state,
      error: `Reservation ${reservation.id} is already ${reservation.status} and cannot be closed again.`,
    };
  }

  const nextStatus =
    params.markAsFailedUncollected && reservation.status === "confirmed"
      ? ("failed" as const)
      : ("cancelled" as const);

  let updatedInventory = state.inventory;
  let updatedAuditLog = state.auditLog;

  if (reservation.status === "confirmed" && reservation.stockReserved) {
    const invItem = state.inventory.find(
      (i) =>
        i.pharmacyId === reservation.pharmacyId &&
        i.medicineId === reservation.medicineId
    );
    if (!invItem) {
      return {
        ok: false,
        state,
        error: "Associated pharmacy inventory item was not found.",
      };
    }

    const nextReserved = Math.max(0, invItem.reservedStock - reservation.quantity);
    const nextAvailable = invItem.availableStock + reservation.quantity;
    const nextPhysical = invItem.physicalStock; // Physical stock remains unchanged!

    updatedInventory = state.inventory.map((i) =>
      i.id === invItem.id
        ? {
            ...i,
            availableStock: nextAvailable,
            reservedStock: nextReserved,
            physicalStock: nextPhysical,
            lastUpdatedAt: params.timestamp,
          }
        : i
    );

    const auditEntry: StockAuditEntry = {
      id: makeId("AUD", state.auditLog.length + 1),
      pharmacyId: reservation.pharmacyId,
      medicineId: reservation.medicineId,
      medicineName: reservation.medicineName,
      eventType: "reservation_cancelled",
      deltaAvailable: reservation.quantity,
      deltaReserved: -reservation.quantity,
      deltaPhysical: 0,
      afterAvailable: nextAvailable,
      afterReserved: nextReserved,
      afterPhysical: nextPhysical,
      actor:
        params.cancelledBy === "customer"
          ? reservation.customerName
          : "Pharmacy Counter Staff",
      note:
        nextStatus === "failed"
          ? `Closed uncollected reservation ${reservation.id}; released ${reservation.quantity} reserved pack(s) back to Available stock (Physical stock unchanged).`
          : `Cancelled confirmed ${reservation.id}; released ${reservation.quantity} reserved pack(s) back to Available stock.`,
      createdAt: params.timestamp,
    };
    updatedAuditLog = [auditEntry, ...state.auditLog];
  }

  const updatedReservations = state.reservations.map((r) =>
    r.id === reservation.id
      ? {
          ...r,
          status: nextStatus,
          stockReserved: false,
          updatedAt: params.timestamp,
        }
      : r
  );

  const targetAudience =
    params.cancelledBy === "customer" ? "pharmacy" : "customer";
  const notification: DemoNotification = {
    id: makeId("NTF", state.notifications.length + 1),
    audience: targetAudience,
    title:
      nextStatus === "failed"
        ? `Reservation closed — Not collected (${reservation.id})`
        : `Reservation cancelled (${reservation.id})`,
    message:
      reservation.stockReserved
        ? `${reservation.quantity} × ${reservation.medicineName} was closed (${nextStatus}) and reserved stock was released back to available inventory.`
        : `Pending request for ${reservation.quantity} × ${reservation.medicineName} was cancelled before stock reservation.`,
    tone: "warning",
    createdAt: params.timestamp,
    read: false,
    relatedReservationId: reservation.id,
  };

  return {
    ok: true,
    message: reservation.stockReserved
      ? `Closed ${reservation.id} (${nextStatus}) and restored ${reservation.quantity} pack(s) to available stock.`
      : `Cancelled pending request ${reservation.id}.`,
    state: {
      ...state,
      inventory: updatedInventory,
      reservations: updatedReservations,
      auditLog: updatedAuditLog,
      notifications: [notification, ...state.notifications],
    },
  };
}

/**
 * 5. Complete in-person collection & direct pharmacy payment.
 * Rule: Consumes reservedStock, decreases physicalStock by quantity, leaves availableStock unchanged,
 * records a completed ShebaSetu pickup sale, and never restores stock.
 */
export function completeReservationCollection(
  state: DemoState,
  params: {
    reservationId: string;
    staffName: string;
    timestamp: string;
  }
): OperationResult {
  const reservation = state.reservations.find(
    (r) => r.id === params.reservationId
  );
  if (!reservation) {
    return { ok: false, state, error: "Reservation record was not found." };
  }

  if (
    reservation.status !== "confirmed" ||
    !reservation.stockReserved ||
    reservation.stockConsumed
  ) {
    return {
      ok: false,
      state,
      error: `Only confirmed, uncollected reservations can be marked collected (current status: ${reservation.status}).`,
    };
  }

  const invItem = state.inventory.find(
    (i) =>
      i.pharmacyId === reservation.pharmacyId &&
      i.medicineId === reservation.medicineId
  );
  if (!invItem || invItem.reservedStock < reservation.quantity) {
    return {
      ok: false,
      state,
      error: "Reserved stock state is insufficient to finalize collection.",
    };
  }

  const nextAvailable = invItem.availableStock;
  const nextReserved = invItem.reservedStock - reservation.quantity;
  const nextPhysical = invItem.physicalStock - reservation.quantity;

  const updatedInventory = state.inventory.map((i) =>
    i.id === invItem.id
      ? {
          ...i,
          availableStock: nextAvailable,
          reservedStock: nextReserved,
          physicalStock: nextPhysical,
          lastUpdatedAt: params.timestamp,
        }
      : i
  );

  const updatedReservations = state.reservations.map((r) =>
    r.id === reservation.id
      ? {
          ...r,
          status: "collected" as const,
          stockReserved: false,
          stockConsumed: true,
          updatedAt: params.timestamp,
        }
      : r
  );

  const saleRecord: SaleTransaction = {
    id: `SAL-${state.sales.length + 501}`,
    pharmacyId: reservation.pharmacyId,
    medicineId: reservation.medicineId,
    medicineName: reservation.medicineName,
    sku: invItem.sku,
    quantity: reservation.quantity,
    unitPrice: reservation.unitPrice,
    totalAmount: reservation.totalAmount,
    channel: "shebasetu_pickup",
    staffName: params.staffName,
    reservationId: reservation.id,
    createdAt: params.timestamp,
    status: "completed",
  };

  const auditEntry: StockAuditEntry = {
    id: makeId("AUD", state.auditLog.length + 1),
    pharmacyId: reservation.pharmacyId,
    medicineId: reservation.medicineId,
    medicineName: reservation.medicineName,
    eventType: "reservation_collected",
    deltaAvailable: 0,
    deltaReserved: -reservation.quantity,
    deltaPhysical: -reservation.quantity,
    afterAvailable: nextAvailable,
    afterReserved: nextReserved,
    afterPhysical: nextPhysical,
    actor: params.staffName,
    note: `Customer collected & paid directly for ${reservation.id}; finalized ${reservation.quantity} reserved pack(s) as sold.`,
    createdAt: params.timestamp,
  };

  const customerNotification: DemoNotification = {
    id: makeId("NTF", state.notifications.length + 1),
    audience: "customer",
    title: `Pickup completed (${reservation.id})`,
    message: `Recorded in-person collection of ${reservation.quantity} × ${reservation.medicineName} at ${reservation.pharmacyName}. Paid directly at pharmacy counter.`,
    tone: "success",
    createdAt: params.timestamp,
    read: false,
    relatedReservationId: reservation.id,
  };

  return {
    ok: true,
    message: `Marked ${reservation.id} collected. Reserved stock finalized as sold and physical stock updated.`,
    state: {
      ...state,
      inventory: updatedInventory,
      reservations: updatedReservations,
      sales: [saleRecord, ...state.sales],
      auditLog: [auditEntry, ...state.auditLog],
      notifications: [customerNotification, ...state.notifications],
    },
  };
}

/**
 * 6. Record an offline counter sale (Barcode scan or ShebaSetu QR-assisted).
 * Rule: Reduces availableStock and physicalStock immediately; blocked if availableStock < quantity.
 */
export function recordOfflineSale(
  state: DemoState,
  params: {
    pharmacyId: string;
    medicineId: string;
    quantity: number;
    channel: Extract<SaleChannel, "offline_barcode" | "offline_qr">;
    staffName: string;
    timestamp: string;
  }
): OperationResult {
  if (!Number.isInteger(params.quantity) || params.quantity <= 0) {
    return {
      ok: false,
      state,
      error: "Enter a valid sale quantity of at least 1 pack.",
    };
  }

  const invItem = state.inventory.find(
    (i) =>
      i.pharmacyId === params.pharmacyId && i.medicineId === params.medicineId
  );
  if (!invItem) {
    return {
      ok: false,
      state,
      error: "Medicine was not found in this pharmacy's digital inventory.",
    };
  }

  if (invItem.availableStock < params.quantity) {
    return {
      ok: false,
      state,
      error: `Insufficient available stock for ${invItem.name}. Available: ${invItem.availableStock} pack(s) (${invItem.reservedStock} reserved for customer pickup).`,
    };
  }

  const nextAvailable = invItem.availableStock - params.quantity;
  const nextReserved = invItem.reservedStock;
  const nextPhysical = invItem.physicalStock - params.quantity;

  const updatedInventory = state.inventory.map((i) =>
    i.id === invItem.id
      ? {
          ...i,
          availableStock: nextAvailable,
          physicalStock: nextPhysical,
          lastUpdatedAt: params.timestamp,
        }
      : i
  );

  const saleRecord: SaleTransaction = {
    id: `SAL-${state.sales.length + 501}`,
    pharmacyId: params.pharmacyId,
    medicineId: invItem.medicineId,
    medicineName: invItem.name,
    sku: invItem.sku,
    quantity: params.quantity,
    unitPrice: invItem.price,
    totalAmount: Number((invItem.price * params.quantity).toFixed(2)),
    channel: params.channel,
    staffName: params.staffName,
    createdAt: params.timestamp,
    status: "completed",
  };

  const methodLabel =
    params.channel === "offline_barcode"
      ? "Barcode counter scan"
      : "ShebaSetu QR-assisted screen";

  const auditEntry: StockAuditEntry = {
    id: makeId("AUD", state.auditLog.length + 1),
    pharmacyId: params.pharmacyId,
    medicineId: invItem.medicineId,
    medicineName: invItem.name,
    eventType: "offline_sale",
    deltaAvailable: -params.quantity,
    deltaReserved: 0,
    deltaPhysical: -params.quantity,
    afterAvailable: nextAvailable,
    afterReserved: nextReserved,
    afterPhysical: nextPhysical,
    actor: params.staffName,
    note: `${methodLabel}: sold ${params.quantity} pack(s) at counter.`,
    createdAt: params.timestamp,
  };

  return {
    ok: true,
    message: `Recorded ${methodLabel.toLowerCase()} for ${params.quantity} × ${invItem.name}. Remaining available: ${nextAvailable}.`,
    state: {
      ...state,
      inventory: updatedInventory,
      sales: [saleRecord, ...state.sales],
      auditLog: [auditEntry, ...state.auditLog],
    },
  };
}

/**
 * 7. Request manual stock confirmation (Type B non-digitized pharmacy or SmartRequest).
 * Rule: Does NOT pretend stock is known and does NOT reserve stock.
 */
export function submitManualStockRequest(
  state: DemoState,
  params: {
    customerName?: string;
    pharmacyId: string;
    medicineId: string;
    requestedQuantity: number;
    requestType: "manual_check" | "smart_request";
    timestamp: string;
  }
): OperationResult {
  if (!Number.isInteger(params.requestedQuantity) || params.requestedQuantity <= 0) {
    return {
      ok: false,
      state,
      error: "Enter a valid quantity of at least 1 pack to request confirmation.",
    };
  }

  const pharmacy = state.pharmacies.find((p) => p.id === params.pharmacyId);
  const catalogueItem = state.catalogue.find((c) => c.id === params.medicineId);
  if (!pharmacy || !catalogueItem) {
    return { ok: false, state, error: "Pharmacy or medicine could not be found." };
  }

  const existingPending = state.manualRequests.find(
    (r) =>
      r.pharmacyId === params.pharmacyId &&
      r.medicineId === params.medicineId &&
      r.status === "pending"
  );
  if (existingPending) {
    return {
      ok: false,
      state,
      error: `A manual stock check (${existingPending.id}) is already pending with ${pharmacy.name}.`,
    };
  }

  const reqId = `MCR-${state.manualRequests.length + 301}`;
  const manualReq: ManualStockRequest = {
    id: reqId,
    customerName: params.customerName?.trim() || "Tanvir Ahmed (Demo Customer)",
    pharmacyId: pharmacy.id,
    pharmacyName: pharmacy.name,
    medicineId: catalogueItem.id,
    medicineName: catalogueItem.name,
    genericName: catalogueItem.genericName,
    packLabel: catalogueItem.packLabel,
    requestedQuantity: params.requestedQuantity,
    requestType: params.requestType,
    status: "pending",
    createdAt: params.timestamp,
  };

  const pharmacyNtf: DemoNotification = {
    id: makeId("NTF", state.notifications.length + 1),
    audience: "pharmacy",
    title: `Manual shelf check requested (${reqId})`,
    message: `Customer asked ${pharmacy.name} to check physical shelf availability for ${params.requestedQuantity} × ${catalogueItem.name}.`,
    tone: "info",
    createdAt: params.timestamp,
    read: false,
  };

  return {
    ok: true,
    message: `Sent manual stock check ${reqId} to ${pharmacy.name}. Staff will verify physical shelf stock.`,
    state: {
      ...state,
      manualRequests: [manualReq, ...state.manualRequests],
      notifications: [pharmacyNtf, ...state.notifications],
    },
  };
}

/**
 * 8. Pharmacy staff responds to a manual stock confirmation request.
 * Rule: Confirms availability, quantity, and price (or marks unavailable),
 * without reserving stock until customer/pharmacy completes reservation!
 */
export function respondToManualStockRequest(
  state: DemoState,
  params: {
    requestId: string;
    available: boolean;
    confirmedQty?: number;
    confirmedUnitPrice?: number;
    staffName: string;
    note?: string;
    timestamp: string;
  }
): OperationResult {
  const target = state.manualRequests.find((r) => r.id === params.requestId);
  if (!target) {
    return { ok: false, state, error: "Manual check request was not found." };
  }
  if (target.status !== "pending") {
    return {
      ok: false,
      state,
      error: `Request ${target.id} has already been answered.`,
    };
  }

  if (params.available && (!params.confirmedQty || params.confirmedQty <= 0)) {
    return {
      ok: false,
      state,
      error: "Enter a confirmed shelf quantity of at least 1 pack.",
    };
  }

  const updatedRequests = state.manualRequests.map((r) =>
    r.id === target.id
      ? {
          ...r,
          status: params.available
            ? ("available_confirmed" as const)
            : ("unavailable" as const),
          confirmedAvailableQty: params.available
            ? params.confirmedQty
            : 0,
          confirmedUnitPrice: params.available
            ? params.confirmedUnitPrice
            : undefined,
          confirmedByStaff: params.staffName,
          note:
            params.note?.trim() ||
            (params.available
              ? "Checked shelf manually; available for reservation."
              : "Currently out of stock on physical shelf."),
          respondedAt: params.timestamp,
        }
      : r
  );

  const customerNtf: DemoNotification = {
    id: makeId("NTF", state.notifications.length + 1),
    audience: "customer",
    title: params.available
      ? `Manual stock confirmed by ${target.pharmacyName}`
      : `Unavailable at ${target.pharmacyName}`,
    message: params.available
      ? `${target.pharmacyName} manually verified ${params.confirmedQty} pack(s) of ${target.medicineName} at ${params.confirmedUnitPrice} BDT. Note: Stock is not reserved until you place and confirm a reservation.`
      : `${target.pharmacyName} checked the shelf and reported ${target.medicineName} is currently unavailable.`,
    tone: params.available ? "success" : "warning",
    createdAt: params.timestamp,
    read: false,
  };

  return {
    ok: true,
    message: params.available
      ? `Confirmed ${params.confirmedQty} pack(s) available for ${target.medicineName}. Customer can now request reservation.`
      : `Marked ${target.medicineName} unavailable for ${target.id}.`,
    state: {
      ...state,
      manualRequests: updatedRequests,
      notifications: [customerNtf, ...state.notifications],
    },
  };
}

/**
 * 9. Adjust or edit an inventory item (stock adjustment / price / threshold / expiry).
 * Rule: Available stock must never become negative; physicalStock stays synchronized as available + reserved.
 */
export function adjustInventoryStock(
  state: DemoState,
  params: {
    inventoryId: string;
    deltaAvailable: number;
    newPrice?: number;
    newLowStockThreshold?: number;
    newExpiryDate?: string;
    actor: string;
    reason: string;
    timestamp: string;
  }
): OperationResult {
  const item = state.inventory.find((i) => i.id === params.inventoryId);
  if (!item) {
    return { ok: false, state, error: "Inventory record was not found." };
  }

  const nextAvailable = item.availableStock + params.deltaAvailable;
  if (nextAvailable < 0) {
    return {
      ok: false,
      state,
      error: `Adjustment rejected: available stock cannot become negative (current available: ${item.availableStock}).`,
    };
  }

  const nextPrice =
    params.newPrice !== undefined && params.newPrice > 0
      ? params.newPrice
      : item.price;
  const nextThreshold =
    params.newLowStockThreshold !== undefined &&
    params.newLowStockThreshold >= 0
      ? params.newLowStockThreshold
      : item.lowStockThreshold;
  const nextExpiry = params.newExpiryDate || item.expiryDate;
  const nextPhysical = nextAvailable + item.reservedStock;

  const updatedInventory = state.inventory.map((i) =>
    i.id === item.id
      ? {
          ...i,
          availableStock: nextAvailable,
          physicalStock: nextPhysical,
          price: nextPrice,
          lowStockThreshold: nextThreshold,
          expiryDate: nextExpiry,
          lastUpdatedAt: params.timestamp,
        }
      : i
  );

  const auditEntry: StockAuditEntry = {
    id: makeId("AUD", state.auditLog.length + 1),
    pharmacyId: item.pharmacyId,
    medicineId: item.medicineId,
    medicineName: item.name,
    eventType: "manual_adjustment",
    deltaAvailable: params.deltaAvailable,
    deltaReserved: 0,
    deltaPhysical: params.deltaAvailable,
    afterAvailable: nextAvailable,
    afterReserved: item.reservedStock,
    afterPhysical: nextPhysical,
    actor: params.actor,
    note: params.reason.trim() || "Manual inventory update verified by pharmacist.",
    createdAt: params.timestamp,
  };

  return {
    ok: true,
    message: `Updated ${item.name} (Available: ${nextAvailable}, Reserved: ${item.reservedStock}, Physical: ${nextPhysical}).`,
    state: {
      ...state,
      inventory: updatedInventory,
      auditLog: [auditEntry, ...state.auditLog],
    },
  };
}

/**
 * 10. Add a new medicine to pharmacy inventory.
 */
export function addMedicineToInventory(
  state: DemoState,
  params: {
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
    timestamp: string;
  }
): OperationResult {
  if (!params.name.trim() || !params.genericName.trim() || !params.sku.trim()) {
    return {
      ok: false,
      state,
      error: "Medicine name, generic name, and SKU/barcode are required.",
    };
  }
  if (params.availableStock < 0 || params.price <= 0) {
    return {
      ok: false,
      state,
      error: "Price must be positive and initial stock cannot be negative.",
    };
  }

  const duplicateSku = state.inventory.find(
    (i) =>
      i.pharmacyId === params.pharmacyId &&
      i.sku.toLowerCase() === params.sku.trim().toLowerCase()
  );
  if (duplicateSku) {
    return {
      ok: false,
      state,
      error: `SKU ${params.sku} already exists in this pharmacy (${duplicateSku.name}). Edit the existing record instead.`,
    };
  }

  // Match or add to shared searchable catalogue so customers can immediately find it!
  let matchedCatalogue = state.catalogue.find(
    (c) => c.name.toLowerCase() === params.name.trim().toLowerCase()
  );
  let nextCatalogue = state.catalogue;
  if (!matchedCatalogue) {
    matchedCatalogue = {
      id: `MED-${state.catalogue.length + 101}`,
      name: params.name.trim(),
      genericName: params.genericName.trim(),
      strength: params.strength.trim() || "Standard",
      dosageForm: params.dosageForm,
      packLabel: params.packLabel.trim() || "Strip of 10",
      manufacturer: params.manufacturer.trim() || "Local Pharma Demo",
      sku: params.sku.trim(),
      indicativePriceBDT: params.price,
      requiresPrescriptionReview: params.requiresPrescriptionReview,
      searchKeywords: [
        params.name.toLowerCase(),
        params.genericName.toLowerCase(),
      ],
    };
    nextCatalogue = [...state.catalogue, matchedCatalogue];
  }

  const newInv: Medicine = {
    id: `INV-${state.inventory.length + 201}`,
    pharmacyId: params.pharmacyId,
    medicineId: matchedCatalogue.id,
    name: matchedCatalogue.name,
    genericName: matchedCatalogue.genericName,
    strength: params.strength.trim() || matchedCatalogue.strength,
    dosageForm: params.dosageForm,
    packLabel: params.packLabel.trim() || matchedCatalogue.packLabel,
    manufacturer: params.manufacturer.trim() || matchedCatalogue.manufacturer,
    sku: params.sku.trim(),
    batchNumber: params.batchNumber.trim() || "B26-NEW",
    price: params.price,
    availableStock: params.availableStock,
    reservedStock: 0,
    physicalStock: params.availableStock,
    lowStockThreshold: params.lowStockThreshold,
    expiryDate: params.expiryDate,
    lastUpdatedAt: params.timestamp,
    source: "digital_verified",
    requiresPrescriptionReview: params.requiresPrescriptionReview,
  };

  const auditEntry: StockAuditEntry = {
    id: makeId("AUD", state.auditLog.length + 1),
    pharmacyId: params.pharmacyId,
    medicineId: newInv.medicineId,
    medicineName: newInv.name,
    eventType: "medicine_added",
    deltaAvailable: params.availableStock,
    deltaReserved: 0,
    deltaPhysical: params.availableStock,
    afterAvailable: params.availableStock,
    afterReserved: 0,
    afterPhysical: params.availableStock,
    actor: params.actor,
    note: `Added ${newInv.name} (${newInv.sku}) to digital catalogue.`,
    createdAt: params.timestamp,
  };

  return {
    ok: true,
    message: `Added ${newInv.name} with ${newInv.availableStock} available pack(s). Now searchable in Customer Demo.`,
    state: {
      ...state,
      catalogue: nextCatalogue,
      inventory: [newInv, ...state.inventory],
      auditLog: [auditEntry, ...state.auditLog],
    },
  };
}

/**
 * 11. Approve physical stock-register digitisation rows.
 * Mandatory Safeguard: Requires physicalShelfVerified === true AND all needs_review rows resolved/verified!
 */
export function approveDigitizedRegisterRows(
  state: DemoState,
  params: {
    pharmacyId: string;
    rows: RegisterDraftRow[];
    physicalShelfVerified: boolean;
    actor: string;
    timestamp: string;
  }
): OperationResult {
  if (params.rows.length === 0) {
    return {
      ok: false,
      state,
      error: "No extracted register rows remain to approve.",
    };
  }

  if (!params.physicalShelfVerified) {
    return {
      ok: false,
      state,
      error:
        "Mandatory safeguard: Confirm that current physical shelf stock was verified before activating extracted records.",
    };
  }

  const unreviewedRow = params.rows.find(
    (r) => r.legibility === "needs_review" && !r.verifiedByStaff
  );
  if (unreviewedRow) {
    return {
      ok: false,
      state,
      error: `Row "${unreviewedRow.name}" was flagged as unclear in the register photo. Review and mark it verified first.`,
    };
  }

  for (const row of params.rows) {
    if (!row.name.trim() || row.quantity <= 0 || row.price <= 0) {
      return {
        ok: false,
        state,
        error: `Invalid quantity or price in row "${row.name || "Unnamed"}". Ensure all quantities and prices are greater than 0.`,
      };
    }
  }

  let workingInventory = [...state.inventory];
  let workingCatalogue = [...state.catalogue];
  const newAuditEntries: StockAuditEntry[] = [];
  let seqOffset = 1;

  for (const row of params.rows) {
    let catItem = workingCatalogue.find(
      (c) =>
        (row.medicineId && c.id === row.medicineId) ||
        c.name.toLowerCase() === row.name.trim().toLowerCase()
    );
    if (!catItem) {
      catItem = {
        id: `MED-${workingCatalogue.length + 101}`,
        name: row.name.trim(),
        genericName: row.genericName.trim() || "Generic Formulation",
        strength: row.strength.trim() || "Standard",
        dosageForm: row.dosageForm,
        packLabel: row.packLabel.trim() || "Strip of 10",
        manufacturer: row.manufacturer.trim() || "Bangladesh Pharma Demo",
        sku: row.sku.trim(),
        indicativePriceBDT: row.price,
        requiresPrescriptionReview: false,
        searchKeywords: [
          row.name.toLowerCase(),
          row.genericName.toLowerCase(),
        ],
      };
      workingCatalogue = [...workingCatalogue, catItem];
    }

    const existingIdx = workingInventory.findIndex(
      (i) => i.pharmacyId === params.pharmacyId && i.medicineId === catItem!.id
    );

    if (existingIdx >= 0) {
      const prev = workingInventory[existingIdx];
      const nextAvail = prev.availableStock + row.quantity;
      const nextPhys = nextAvail + prev.reservedStock;
      workingInventory[existingIdx] = {
        ...prev,
        availableStock: nextAvail,
        physicalStock: nextPhys,
        price: row.price,
        expiryDate: row.expiryDate,
        batchNumber: row.batchNumber || prev.batchNumber,
        source: "digitized_register",
        lastUpdatedAt: params.timestamp,
      };
      newAuditEntries.push({
        id: makeId("AUD", state.auditLog.length + seqOffset++),
        pharmacyId: params.pharmacyId,
        medicineId: catItem.id,
        medicineName: catItem.name,
        eventType: "register_digitized",
        deltaAvailable: row.quantity,
        deltaReserved: 0,
        deltaPhysical: row.quantity,
        afterAvailable: nextAvail,
        afterReserved: prev.reservedStock,
        afterPhysical: nextPhys,
        actor: params.actor,
        note: `Approved register extraction (+${row.quantity} verified pack(s)).`,
        createdAt: params.timestamp,
      });
    } else {
      const created: Medicine = {
        id: `INV-${workingInventory.length + 201}`,
        pharmacyId: params.pharmacyId,
        medicineId: catItem.id,
        name: catItem.name,
        genericName: catItem.genericName,
        strength: row.strength || catItem.strength,
        dosageForm: row.dosageForm,
        packLabel: row.packLabel || catItem.packLabel,
        manufacturer: row.manufacturer || catItem.manufacturer,
        sku: row.sku || catItem.sku,
        batchNumber: row.batchNumber || "REG-2026",
        price: row.price,
        availableStock: row.quantity,
        reservedStock: 0,
        physicalStock: row.quantity,
        lowStockThreshold: row.lowStockThreshold || 10,
        expiryDate: row.expiryDate,
        lastUpdatedAt: params.timestamp,
        source: "digitized_register",
        requiresPrescriptionReview: catItem.requiresPrescriptionReview,
      };
      workingInventory = [created, ...workingInventory];
      newAuditEntries.push({
        id: makeId("AUD", state.auditLog.length + seqOffset++),
        pharmacyId: params.pharmacyId,
        medicineId: catItem.id,
        medicineName: catItem.name,
        eventType: "register_digitized",
        deltaAvailable: row.quantity,
        deltaReserved: 0,
        deltaPhysical: row.quantity,
        afterAvailable: row.quantity,
        afterReserved: 0,
        afterPhysical: row.quantity,
        actor: params.actor,
        note: `Digitized new shelf item from physical register (${row.quantity} verified pack(s)).`,
        createdAt: params.timestamp,
      });
    }
  }

  const updatedPharmacies = state.pharmacies.map((p) =>
    p.id === params.pharmacyId
      ? {
          ...p,
          inventoryMode: "digital" as const,
          onboardingWeek: Math.max(p.onboardingWeek, 5),
        }
      : p
  );

  return {
    ok: true,
    message: `Approved ${params.rows.length} register record(s) and activated verified digital inventory for customer search.`,
    state: {
      ...state,
      pharmacies: updatedPharmacies,
      catalogue: workingCatalogue,
      inventory: workingInventory,
      auditLog: [...newAuditEntries, ...state.auditLog],
    },
  };
}

/**
 * 12. Change Pharmacy Subscription Tier (Demo Plan Switcher).
 */
export function updatePharmacySubscriptionTier(
  state: DemoState,
  params: {
    pharmacyId: string;
    tier: SubscriptionTierId;
  }
): OperationResult {
  const pharmacy = state.pharmacies.find((p) => p.id === params.pharmacyId);
  if (!pharmacy) {
    return { ok: false, state, error: "Pharmacy record was not found." };
  }

  const updatedPharmacies = state.pharmacies.map((p) =>
    p.id === params.pharmacyId ? { ...p, subscriptionTier: params.tier } : p
  );

  return {
    ok: true,
    message: `Switched ${pharmacy.name} demo subscription to ${params.tier.toUpperCase()} tier.`,
    state: {
      ...state,
      pharmacies: updatedPharmacies,
    },
  };
}

/**
 * 13. Deterministic Simulated AI Restocking & Inventory Intelligence (Premium Tier).
 * Analyzes BOTH ShebaSetu pickup sales and recorded offline counter sales, plus expiry windows.
 */
export function computeSimulatedAiRecommendations(
  state: DemoState,
  pharmacyId: string,
  channelFilter: "all" | "online_only" | "offline_only" = "all"
): SimulatedAiRecommendation[] {
  const pharmacyItems = state.inventory.filter(
    (item) => item.pharmacyId === pharmacyId
  );
  const pharmacySales = state.sales.filter((s) => s.pharmacyId === pharmacyId);

  return pharmacyItems
    .map((item) => {
      const itemSales = pharmacySales.filter(
        (s) => s.medicineId === item.medicineId
      );
      const onlineUnits = itemSales
        .filter((s) => s.channel === "shebasetu_pickup")
        .reduce((acc, s) => acc + s.quantity, 0);
      const offlineUnits = itemSales
        .filter((s) => s.channel !== "shebasetu_pickup")
        .reduce((acc, s) => acc + s.quantity, 0);

      const effectiveUnits =
        channelFilter === "online_only"
          ? onlineUnits
          : channelFilter === "offline_only"
          ? offlineUnits
          : onlineUnits + offlineUnits;

      const expiringSoon = isExpiringSoon(item.expiryDate);
      const deficit = Math.max(0, item.lowStockThreshold * 2 - item.availableStock);
      const rawSuggested = expiringSoon
        ? Math.max(5, Math.ceil(effectiveUnits * 1.2))
        : Math.max(10, deficit + Math.ceil(effectiveUnits * 1.8));
      const suggestedRestockQty = Math.ceil(rawSuggested / 5) * 5;

      let riskLevel: SimulatedAiRecommendation["riskLevel"] = "low";
      if (
        item.availableStock <= item.lowStockThreshold ||
        (effectiveUnits >= 8 && item.availableStock < effectiveUnits * 2)
      ) {
        riskLevel = "high";
      } else if (
        item.availableStock <= item.lowStockThreshold * 1.6 ||
        expiringSoon
      ) {
        riskLevel = "medium";
      }

      const demandTrendLabel: SimulatedAiRecommendation["demandTrendLabel"] =
        expiringSoon
          ? "Watch expiry window"
          : onlineUnits >= offlineUnits && onlineUnits > 0
          ? "Rising demand"
          : "Steady counter velocity";

      const rationale = expiringSoon
        ? `Current batch (${item.batchNumber}) expires on ${item.expiryDate}. Order a smaller replenishment batch (${suggestedRestockQty} packs) after clearing current shelf units.`
        : `Combined 7-day movement is ${onlineUnits + offlineUnits} packs (${onlineUnits} ShebaSetu pickup + ${offlineUnits} counter sales) against ${item.availableStock} available (${item.reservedStock} reserved).`;

      return {
        medicineId: item.medicineId,
        medicineName: item.name,
        genericName: item.genericName,
        sku: item.sku,
        availableStock: item.availableStock,
        reservedStock: item.reservedStock,
        physicalStock: item.physicalStock,
        lowStockThreshold: item.lowStockThreshold,
        expiryDate: item.expiryDate,
        onlineUnits7d: onlineUnits,
        offlineUnits7d: offlineUnits,
        totalUnits7d: effectiveUnits,
        demandTrendLabel,
        riskLevel,
        suggestedRestockQty,
        rationale,
      };
    })
    .sort((a, b) => {
      const rank = { high: 0, medium: 1, low: 2 };
      if (rank[a.riskLevel] !== rank[b.riskLevel]) {
        return rank[a.riskLevel] - rank[b.riskLevel];
      }
      return b.totalUnits7d - a.totalUnits7d;
    });
}

/* -------------------------------------------------------------------------- */
/*  ShebaSetu Blood — 4-Month (120-Day) Donor Health & Cooldown Rules         */
/* -------------------------------------------------------------------------- */

export const DONOR_COOLDOWN_DAYS = 120;

export function getDonorDaysSinceLastDonation(
  donor: Pick<
    BloodDonor,
    "daysSinceLastDonation" | "lastVerifiedDonation" | "lastSelfReportedDonation"
  >,
  referenceIsoDate = "2026-12-05"
): number | null {
  if (typeof donor.daysSinceLastDonation === "number") {
    return Math.max(0, Math.round(donor.daysSinceLastDonation));
  }
  const rawDate =
    donor.lastVerifiedDonation?.date || donor.lastSelfReportedDonation;
  if (!rawDate) return null;
  const lastMs = new Date(rawDate).getTime();
  const refMs = new Date(referenceIsoDate).getTime();
  if (Number.isNaN(lastMs) || Number.isNaN(refMs)) return null;
  const diffDays = Math.floor((refMs - lastMs) / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDays);
}

export function isDonorInCooldown(
  donor: Pick<
    BloodDonor,
    | "daysSinceLastDonation"
    | "lastVerifiedDonation"
    | "lastSelfReportedDonation"
    | "cooldownUntil"
  >,
  referenceIsoDate = "2026-12-05"
): boolean {
  const days = getDonorDaysSinceLastDonation(donor, referenceIsoDate);
  if (days !== null) {
    return days < DONOR_COOLDOWN_DAYS;
  }
  if (donor.cooldownUntil) {
    const untilMs = new Date(donor.cooldownUntil).getTime();
    const refMs = new Date(referenceIsoDate).getTime();
    if (!Number.isNaN(untilMs) && !Number.isNaN(refMs)) {
      return untilMs > refMs;
    }
  }
  return false;
}

export function getRemainingCooldownDays(
  donor: Pick<
    BloodDonor,
    | "daysSinceLastDonation"
    | "lastVerifiedDonation"
    | "lastSelfReportedDonation"
    | "cooldownUntil"
  >,
  referenceIsoDate = "2026-12-05"
): number {
  const days = getDonorDaysSinceLastDonation(donor, referenceIsoDate);
  if (days !== null) {
    return Math.max(0, DONOR_COOLDOWN_DAYS - days);
  }
  if (donor.cooldownUntil) {
    const untilMs = new Date(donor.cooldownUntil).getTime();
    const refMs = new Date(referenceIsoDate).getTime();
    if (!Number.isNaN(untilMs) && !Number.isNaN(refMs)) {
      return Math.max(0, Math.ceil((untilMs - refMs) / (1000 * 60 * 60 * 24)));
    }
  }
  return 0;
}
