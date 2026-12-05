import type { SubscriptionPlan, SubscriptionTierId } from "@/types/shebasetu";

/** Canonical pharmacy billing policy used across public and demo experiences. */
export const PHARMACY_PRICING_MODEL = {
  billingType: "fixed-monthly" as const,
  summary:
    "Pharmacies choose a fixed monthly plan of BDT 500, BDT 750, or BDT 1,000. The monthly price does not change with sales volume.",
  commission:
    "There is no per-order commission or customer platform fee. Customers pay the pharmacy directly.",
  salesReporting:
    "Sales are recorded for operational reporting and analytics only; they do not change the monthly subscription price.",
} as const;

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: "basic",
    name: "Basic",
    monthlyPriceBDT: 500,
    tagline:
      "Complete primary setup with digital shelf, reservations & barcode/QR counter sales",
    pricingNote:
      "Fixed BDT 500/month. No per-order commission, no customer platform fee, and no sales-volume pricing.",
    entitlements: {
      digitalInventory: true,
      reservationSync: true,
      basicReports: true,
      offlineBarcodeAndQrSales: true,
      lowStockAndExpiryAlerts: false,
      advancedAnalytics: false,
      aiRestockingIntelligence: false,
    },
    features: [
      "Pharmacy dashboard, digital inventory & verified medicine listing",
      "Barcode scan & ShebaSetu QR-assisted offline counter sales",
      "Photo-based stock-register digitization with human review",
      "Order & reservation management with atomic stock synchronization",
      "Available, reserved & physical stock tracking with audit log",
    ],
  },
  {
    id: "growth",
    name: "Growth",
    monthlyPriceBDT: 750,
    tagline:
      "Online + offline sales analytics, staff accountability & stock alerts",
    pricingNote:
      "Fixed BDT 750/month. The monthly price stays the same regardless of order volume.",
    highlighted: true,
    entitlements: {
      digitalInventory: true,
      reservationSync: true,
      basicReports: true,
      offlineBarcodeAndQrSales: true,
      lowStockAndExpiryAlerts: true,
      advancedAnalytics: true,
      aiRestockingIntelligence: false,
    },
    features: [
      "Everything in Basic",
      "Sales analytics covering both ShebaSetu (online) & offline counter sales",
      "Multi-staff counter attribution & movement history",
      "Automated low-stock, stale-record & batch expiry alerts",
      "Channel comparison charts for counter vs. reservation turnover",
    ],
  },
  {
    id: "premium",
    name: "Premium",
    monthlyPriceBDT: 1000,
    tagline:
      "Machine-learning demand tracking & advisory restocking suggestions",
    pricingNote:
      "Fixed BDT 1,000/month. Includes advisory AI insights with no per-order commission or customer platform fee.",
    entitlements: {
      digitalInventory: true,
      reservationSync: true,
      basicReports: true,
      offlineBarcodeAndQrSales: true,
      lowStockAndExpiryAlerts: true,
      advancedAnalytics: true,
      aiRestockingIntelligence: true,
    },
    features: [
      "Everything in Growth",
      "Machine-learning demand tracking across online & offline sales (demo)",
      "Advisory restocking quantity suggestions — owner always decides",
      "High-demand medicine velocity & stock-out risk flagging",
      "Batch-expiry-aware replenishment guidance",
    ],
  },
];

export function getSubscriptionPlan(tier: SubscriptionTierId): SubscriptionPlan {
  return (
    SUBSCRIPTION_PLANS.find((plan) => plan.id === tier) ?? SUBSCRIPTION_PLANS[0]
  );
}
