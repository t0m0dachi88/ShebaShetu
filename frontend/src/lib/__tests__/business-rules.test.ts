import { describe, expect, it } from "vitest";
import { createInitialDemoState, SAMPLE_REGISTER_TEMPLATES } from "@/data/mock-data";
import {
  DONOR_COOLDOWN_DAYS,
  adjustInventoryStock,
  approveDigitizedRegisterRows,
  cancelReservation,
  completeReservationCollection,
  confirmReservation,
  createReservationRequest,
  getDonorDaysSinceLastDonation,
  getRemainingCooldownDays,
  isDonorInCooldown,
  recordOfflineSale,
  rejectReservation,
} from "@/lib/business-rules";

const NOW = "2026-12-05T01:30:00+06:00";

describe("ShebaSetu Pharma deterministic inventory & reservation rules", () => {
  it("keeps physicalStock === availableStock + reservedStock across initial seed", () => {
    const initial = createInitialDemoState();
    for (const item of initial.inventory) {
      expect(item.availableStock).toBeGreaterThanOrEqual(0);
      expect(item.reservedStock).toBeGreaterThanOrEqual(0);
      expect(item.physicalStock).toBe(item.availableStock + item.reservedStock);
    }
  });

  it("follows exact 100 -> 95/5/100 -> 95/0/95 lifecycle on request, confirm, and pickup", () => {
    const base = createInitialDemoState();
    // Napa 500mg at pharma-1 starts at 42/0/42
    const reqRes = createReservationRequest(base, {
      pharmacyId: "pharma-1",
      medicineId: "med-napa-500",
      quantity: 5,
      availabilitySource: "digital",
      timestamp: NOW,
    });
    expect(reqRes.ok).toBe(true);
    const createdId = reqRes.state.reservations[0].id;

    // 1. Pending request does NOT change stock
    const afterPending = reqRes.state.inventory.find((i) => i.id === "INV-101")!;
    expect(afterPending.availableStock).toBe(42);
    expect(afterPending.reservedStock).toBe(0);
    expect(afterPending.physicalStock).toBe(42);

    // 2. Confirm moves 5 from available to reserved; physical stays 42
    const confRes = confirmReservation(reqRes.state, {
      reservationId: createdId,
      actor: "Test Pharmacist",
      timestamp: NOW,
    });
    expect(confRes.ok).toBe(true);
    const afterConfirm = confRes.state.inventory.find((i) => i.id === "INV-101")!;
    expect(afterConfirm.availableStock).toBe(37);
    expect(afterConfirm.reservedStock).toBe(5);
    expect(afterConfirm.physicalStock).toBe(42);

    // 3. Repeated confirm click is blocked (never reserves twice)
    const dupConfirm = confirmReservation(confRes.state, {
      reservationId: createdId,
      timestamp: NOW,
    });
    expect(dupConfirm.ok).toBe(false);

    // 4. Collection consumes reserved stock and deducts physical stock
    const colRes = completeReservationCollection(confRes.state, {
      reservationId: createdId,
      staffName: "Test Pharmacist",
      timestamp: NOW,
    });
    expect(colRes.ok).toBe(true);
    const afterCollect = colRes.state.inventory.find((i) => i.id === "INV-101")!;
    expect(afterCollect.availableStock).toBe(37);
    expect(afterCollect.reservedStock).toBe(0);
    expect(afterCollect.physicalStock).toBe(37);
  });

  it("restores reserved stock exactly once on cancellation and never on rejected pending requests", () => {
    const base = createInitialDemoState();
    // RES-101 is pending (2 x Napa Extra at pharma-1, stock 6/0/6)
    const rej = rejectReservation(base, {
      reservationId: "RES-101",
      timestamp: NOW,
    });
    expect(rej.ok).toBe(true);
    const napaExtra = rej.state.inventory.find((i) => i.id === "INV-102")!;
    expect(napaExtra.availableStock).toBe(6);
    expect(napaExtra.reservedStock).toBe(0);

    // RES-102 is confirmed (3 x Seclo 20mg at pharma-1, stock 9/3/12)
    const can = cancelReservation(base, {
      reservationId: "RES-102",
      cancelledBy: "customer",
      timestamp: NOW,
    });
    expect(can.ok).toBe(true);
    const seclo = can.state.inventory.find((i) => i.id === "INV-103")!;
    expect(seclo.availableStock).toBe(12);
    expect(seclo.reservedStock).toBe(0);
    expect(seclo.physicalStock).toBe(12);

    // Second cancel is blocked (never restores twice)
    const dupCan = cancelReservation(can.state, {
      reservationId: "RES-102",
      cancelledBy: "customer",
      timestamp: NOW,
    });
    expect(dupCan.ok).toBe(false);
  });

  it("deducts available and physical stock on offline sales and blocks insufficient stock", () => {
    const base = createInitialDemoState();
    const blocked = recordOfflineSale(base, {
      pharmacyId: "pharma-1",
      medicineId: "med-orsaline", // 5 available
      quantity: 9,
      channel: "offline_barcode",
      staffName: "Staff",
      timestamp: NOW,
    });
    expect(blocked.ok).toBe(false);

    const valid = recordOfflineSale(base, {
      pharmacyId: "pharma-1",
      medicineId: "med-orsaline",
      quantity: 2,
      channel: "offline_qr",
      staffName: "Staff",
      timestamp: NOW,
    });
    expect(valid.ok).toBe(true);
    const ors = valid.state.inventory.find((i) => i.id === "INV-104")!;
    expect(ors.availableStock).toBe(3);
    expect(ors.physicalStock).toBe(3);

    // Manual negative stock adjustment is also blocked
    const negAdj = adjustInventoryStock(valid.state, {
      inventoryId: "INV-104",
      deltaAvailable: -10,
      actor: "Staff",
      reason: "Test",
      timestamp: NOW,
    });
    expect(negAdj.ok).toBe(false);
  });

  it("enforces human review & physical shelf verification safeguards on register digitisation", () => {
    const base = createInitialDemoState();
    const sampleRows = SAMPLE_REGISTER_TEMPLATES[0].rows;

    // Fails when physicalShelfVerified is false
    const unverifiedShelf = approveDigitizedRegisterRows(base, {
      pharmacyId: "pharma-3",
      rows: sampleRows,
      physicalShelfVerified: false,
      actor: "Pharmacist",
      timestamp: NOW,
    });
    expect(unverifiedShelf.ok).toBe(false);

    // Fails when smudged row DRF-3 is still unreviewed
    const unreviewedFlag = approveDigitizedRegisterRows(base, {
      pharmacyId: "pharma-3",
      rows: sampleRows,
      physicalShelfVerified: true,
      actor: "Pharmacist",
      timestamp: NOW,
    });
    expect(unreviewedFlag.ok).toBe(false);

    // Succeeds once staff marks all rows verified + physical shelf verified, and activates digital mode!
    const reviewedRows = sampleRows.map((r) => ({ ...r, verifiedByStaff: true }));
    const approved = approveDigitizedRegisterRows(base, {
      pharmacyId: "pharma-3",
      rows: reviewedRows,
      physicalShelfVerified: true,
      actor: "Pharmacist",
      timestamp: NOW,
    });
    expect(approved.ok).toBe(true);
    const pharma3 = approved.state.pharmacies.find((p) => p.id === "pharma-3")!;
    expect(pharma3.inventoryMode).toBe("digital");
  });

  it("enforces the 4-month (120-day) blood donor recovery cooldown safeguard", () => {
    expect(DONOR_COOLDOWN_DAYS).toBe(120);
    const base = createInitialDemoState();
    const lockedDonor = base.bloodDonors.find((d) => d.id === "dnr-3")!; // 78 days
    const clearedDonor = base.bloodDonors.find((d) => d.id === "dnr-1")!; // 174 days

    expect(getDonorDaysSinceLastDonation(lockedDonor)).toBe(78);
    expect(isDonorInCooldown(lockedDonor)).toBe(true);
    expect(getRemainingCooldownDays(lockedDonor)).toBe(42);

    expect(getDonorDaysSinceLastDonation(clearedDonor)).toBe(174);
    expect(isDonorInCooldown(clearedDonor)).toBe(false);
    expect(getRemainingCooldownDays(clearedDonor)).toBe(0);

    // Boundary check: day 119 is still locked (1 day remaining); day 120 clears cooldown
    expect(isDonorInCooldown({ ...clearedDonor, daysSinceLastDonation: 119 })).toBe(true);
    expect(getRemainingCooldownDays({ ...clearedDonor, daysSinceLastDonation: 119 })).toBe(1);
    expect(isDonorInCooldown({ ...clearedDonor, daysSinceLastDonation: 120 })).toBe(false);
    expect(getRemainingCooldownDays({ ...clearedDonor, daysSinceLastDonation: 120 })).toBe(0);
  });
});
