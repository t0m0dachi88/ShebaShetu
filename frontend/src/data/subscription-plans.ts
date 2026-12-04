import type { SubscriptionPlan, SubscriptionTierId } from "@/types/shebasetu";

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: "basic",
    name: "Basic",
    monthlyPriceBDT: 500,
    tagline: "Core digital shelf & reservation sync for neighbourhood pharmacies",
    salesBandNote:
      "Entry monthly tier (BDT 500/mo). Exact completed ShebaSetu sales bands to be finalized after pilot validation.",
    entitlements: {
      digitalInventory: true,
      reservationSync: true,
      basicReports: true,
      offlineBarcodeAndQrSales: false,
      lowStockAndExpiryAlerts: false,
      advancedAnalytics: false,
      aiRestockingIntelligence: false,
    },
    features: [
      "Verified digital medicine catalogue & public search listing",
      "Photograph-based physical register digitisation with staff review",
      "Customer reservation queue & automatic stock synchronization",
      "Available, reserved & physical stock tracking",
      "Basic monthly completed ShebaSetu pickup summary",
    ],
  },
  {
    id: "growth",
    name: "Growth",
    monthlyPriceBDT: 750,
    tagline: "Counter sales synchronization, stock alerts & staff accountability",
    salesBandNote:
      "Mid monthly tier (BDT 750/mo) based on completed ShebaSetu pickup orders; offline counter sales never increase billing.",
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
      "Barcode counter scan & ShebaSetu QR-assisted offline sales",
      "Multi-staff counter attribution & audit log",
      "Automated low-stock & 90-day batch expiry alerts",
      "Online vs. offline channel sales breakdown charts",
    ],
  },
  {
    id: "premium",
    name: "Premium",
    monthlyPriceBDT: 1000,
    tagline: "Full operational suite with simulated AI restocking intelligence",
    salesBandNote:
      "Capped maximum tier (BDT 1,000/mo cap). Zero per-order commission and zero customer platform fees.",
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
      "Simulated AI restocking quantity recommendations",
      "Combined ShebaSetu pickup + offline counter demand trend analysis",
      "Batch-expiry-aware replenishment sizing",
      "Priority stock-out risk flagging for high-velocity medicines",
    ],
  },
];

export function getSubscriptionPlan(tier: SubscriptionTierId): SubscriptionPlan {
  return (
    SUBSCRIPTION_PLANS.find((plan) => plan.id === tier) ?? SUBSCRIPTION_PLANS[0]
  );
}
