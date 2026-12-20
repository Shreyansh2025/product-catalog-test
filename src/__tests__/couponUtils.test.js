import { describe, it, expect } from "vitest";
import {
  VALID_COUPON,
  roundMoney,
  calculateDiscount,
  evaluateCouponApplication,
  reconcileCouponWithSubtotal,
} from "@/utils/couponUtils";
import { calculateCartTotals } from "@/utils/cart";

describe("couponUtils", () => {
  it("rejects invalid or empty coupon codes", () => {
    const invalid = evaluateCouponApplication("SAVE20", 600);
    expect(invalid.ok).toBe(false);
    expect(invalid.coupon).toBe("");
    expect(invalid.feedback.type).toBe("error");

    const empty = evaluateCouponApplication("   ", 600);
    expect(empty.ok).toBe(false);
    expect(empty.coupon).toBe("");
    expect(empty.feedback.type).toBe("error");
  });

  it("accepts SAVE10 when subtotal is at least $500", () => {
    const result = evaluateCouponApplication("SAVE10", 500);
    expect(result.ok).toBe(true);
    expect(result.coupon).toBe(VALID_COUPON);
    expect(result.feedback.type).toBe("success");
  });

  it("accepts lowercase save10 and ignores surrounding whitespace", () => {
    const result = evaluateCouponApplication("  save10  ", 750);
    expect(result.ok).toBe(true);
    expect(result.coupon).toBe(VALID_COUPON);
    expect(result.feedback.type).toBe("success");
  });

  it("rejects SAVE10 when subtotal is below $500 (e.g., $499)", () => {
    const result = evaluateCouponApplication("SAVE10", 499);
    expect(result.ok).toBe(false);
    expect(result.coupon).toBe("");
    expect(result.feedback.type).toBe("error");
    expect(calculateDiscount(499, "SAVE10")).toBe(0);
  });

  it("applies exactly 10% discount at $500 ($50 off, $450 final)", () => {
    const discount = calculateDiscount(500, "SAVE10");
    expect(discount).toBe(50);

    const totals = calculateCartTotals(
      [{ id: 1, title: "Item", price: 500, quantity: 1, stock: 5 }],
      "SAVE10"
    );
    expect(totals.subtotal).toBe(500);
    expect(totals.discount).toBe(50);
    expect(totals.total).toBe(450);
  });

  it("applies 10% discount correctly above $500 ($1000 -> $100 off, $900 final)", () => {
    const totals = calculateCartTotals(
      [{ id: 1, title: "Laptop", price: 1000, quantity: 1, stock: 3 }],
      "SAVE10"
    );
    expect(totals.subtotal).toBe(1000);
    expect(totals.discount).toBe(100);
    expect(totals.total).toBe(900);
  });

  it("automatically removes coupon when subtotal drops below $500 (e.g., $400)", () => {
    const reconciled = reconcileCouponWithSubtotal("SAVE10", 400);
    expect(reconciled.coupon).toBe("");
    expect(reconciled.wasAutoRemoved).toBe(true);
    expect(reconciled.feedback).toEqual({
      type: "removed",
      message: expect.stringMatching(/SAVE10.*removed.*\$500/i),
    });

    const totals = calculateCartTotals(
      [{ id: 1, title: "Item", price: 400, quantity: 1, stock: 5 }],
      reconciled.coupon
    );
    expect(totals.discount).toBe(0);
    expect(totals.total).toBe(400);
  });

  it("handles decimal prices and floating-point currency rounding safely", () => {
    expect(roundMoney(1.005)).toBe(1.01);
    expect(roundMoney(19.99 * 3)).toBe(59.97);

    const totals = calculateCartTotals(
      [
        { id: 1, title: "A", price: 199.99, quantity: 2, stock: 10 },
        { id: 2, title: "B", price: 100.07, quantity: 1, stock: 10 },
      ],
      "SAVE10"
    );
    // 399.98 + 100.07 = 500.05 -> 10% = 50.005 -> rounds to 50.01 -> total 450.04
    expect(totals.subtotal).toBe(500.05);
    expect(totals.discount).toBe(50.01);
    expect(totals.total).toBe(450.04);
  });
});
