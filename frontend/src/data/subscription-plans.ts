import type { SubscriptionPlan, SubscriptionTierId } from "@/types/shebasetu";

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: "basic",
    name: "Basic",
    monthlyPriceBDT: 500,
    tagline:
      "Complete primary setup with digital shelf, reservations & barcode/QR counter sales",
    salesBandNote:
      "Flat BDT 500/month — never based on sales volume, zero per-order commission, never affects search ranking.",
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
    salesBandNote:
      "Flat BDT 750/month — predictable fixed pricing regardless of monthly order volume.",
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
    salesBandNote:
      "Flat BDT 1,000/month — zero per-order commission, zero customer platform fees, advisory AI only.",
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
