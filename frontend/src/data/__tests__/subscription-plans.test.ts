import { describe, expect, it } from "vitest";
import { PHARMACY_PRICING_MODEL, SUBSCRIPTION_PLANS } from "@/data/subscription-plans";

describe("ShebaSetu fixed monthly pharmacy pricing", () => {
  it("defines the three confirmed monthly tiers", () => {
    expect(SUBSCRIPTION_PLANS.map((plan) => plan.monthlyPriceBDT)).toEqual([
      500, 750, 1000,
    ]);
  });

  it("uses fixed monthly pricing independent of sales volume", () => {
    expect(PHARMACY_PRICING_MODEL.billingType).toBe("fixed-monthly");
    expect(PHARMACY_PRICING_MODEL.summary).toContain("does not change with sales volume");
  });

  it("does not describe any tier as sales-based", () => {
    for (const plan of SUBSCRIPTION_PLANS) {
      expect(plan.pricingNote.toLowerCase()).not.toContain("sales-based");
      expect(plan.pricingNote.toLowerCase()).not.toContain("based on sales volume");
    }
  });
});
