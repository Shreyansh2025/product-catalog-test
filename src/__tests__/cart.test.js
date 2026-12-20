import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import {
  CART_STORAGE_KEY,
  parseStoredCart,
  calculateCartTotals,
} from "@/utils/cart";
import { useCart, resetCartStoreCache } from "@/hooks/useCart";

const LAPTOP = {
  id: 10,
  title: "Ultrabook Laptop",
  price: 300,
  stock: 3,
  thumbnail: "https://example.com/laptop.png",
  brand: "TechCo",
  category: "laptops",
};

const HEADPHONES = {
  id: 20,
  title: "Studio Headphones",
  price: 200,
  stock: 2,
  thumbnail: "https://example.com/headphones.png",
  brand: "AudioLab",
  category: "accessories",
};

const OUT_OF_STOCK = {
  id: 30,
  title: "Sold Out Watch",
  price: 150,
  stock: 0,
  thumbnail: "",
};

describe("cart storage & useCart hook", () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetCartStoreCache();
  });

  it("adds a product and adds the same product twice by increasing quantity", () => {
    const { result } = renderHook(() => useCart());

    act(() => {
      result.current.addItem(LAPTOP);
    });
    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0].quantity).toBe(1);
    expect(result.current.subtotal).toBe(300);
    expect(result.current.itemCount).toBe(1);

    act(() => {
      result.current.addItem(LAPTOP);
    });
    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0].quantity).toBe(2);
    expect(result.current.subtotal).toBe(600);
    expect(result.current.itemCount).toBe(2);
  });

  it("refuses to add an out-of-stock product", () => {
    const { result } = renderHook(() => useCart());

    let added;
    act(() => {
      added = result.current.addItem(OUT_OF_STOCK);
    });
    expect(added).toBe(false);
    expect(result.current.items).toHaveLength(0);
  });

  it("increases and decreases quantity while respecting stock ceiling and minimum of 1", () => {
    const { result } = renderHook(() => useCart());

    act(() => {
      result.current.addItem(HEADPHONES); // stock = 2
    });

    // Cannot go below 1
    act(() => {
      result.current.updateQuantity(HEADPHONES.id, -1);
    });
    expect(result.current.items[0].quantity).toBe(1);

    // Increase to stock limit (2)
    act(() => {
      result.current.updateQuantity(HEADPHONES.id, 1);
    });
    expect(result.current.items[0].quantity).toBe(2);

    // Cannot exceed stock via updateQuantity
    act(() => {
      result.current.updateQuantity(HEADPHONES.id, 5);
    });
    expect(result.current.items[0].quantity).toBe(2);

    // Cannot exceed stock via addItem
    let addedAgain;
    act(() => {
      addedAgain = result.current.addItem(HEADPHONES);
    });
    expect(addedAgain).toBe(false);
    expect(result.current.items[0].quantity).toBe(2);

    // Decrease back to 1
    act(() => {
      result.current.updateQuantity(HEADPHONES.id, -1);
    });
    expect(result.current.items[0].quantity).toBe(1);
  });

  it("removes a product and updates totals immediately", () => {
    const { result } = renderHook(() => useCart());

    act(() => {
      result.current.addItem(LAPTOP);
      result.current.addItem(HEADPHONES);
    });
    expect(result.current.subtotal).toBe(500);

    act(() => {
      result.current.removeItem(LAPTOP.id);
    });
    expect(result.current.items.map((i) => i.id)).toEqual([HEADPHONES.id]);
    expect(result.current.subtotal).toBe(200);
    expect(result.current.total).toBe(200);
  });

  it("clears the cart cleanly", () => {
    const { result } = renderHook(() => useCart());

    act(() => {
      result.current.addItem(LAPTOP);
      result.current.addItem(HEADPHONES);
      result.current.applyCoupon("SAVE10");
    });
    expect(result.current.discount).toBe(50);

    act(() => {
      result.current.clearCart();
    });
    expect(result.current.items).toEqual([]);
    expect(result.current.coupon).toBe("");
    expect(result.current.subtotal).toBe(0);
    expect(result.current.total).toBe(0);
  });

  it("restores cart and valid coupon from localStorage across sessions", () => {
    window.localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify({
        items: [{ ...LAPTOP, quantity: 2 }],
        coupon: "save10",
      })
    );
    resetCartStoreCache();

    const { result } = renderHook(() => useCart());
    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0].quantity).toBe(2);
    expect(result.current.coupon).toBe("SAVE10");
    expect(result.current.subtotal).toBe(600);
    expect(result.current.discount).toBe(60);
    expect(result.current.total).toBe(540);
  });

  it("handles corrupted localStorage data safely without crashing", () => {
    // Malformed JSON
    expect(parseStoredCart("{invalid-json")).toEqual({ items: [], coupon: "" });
    // Wrong root types
    expect(parseStoredCart("null")).toEqual({ items: [], coupon: "" });
    expect(parseStoredCart("12345")).toEqual({ items: [], coupon: "" });
    expect(parseStoredCart("[]")).toEqual({ items: [], coupon: "" });

    // Corrupted item payloads & clamped quantities & ineligible coupon
    const mixed = parseStoredCart(
      JSON.stringify({
        items: [
          null,
          { id: 1, title: "Bad price", price: "NaN", stock: 5, quantity: 1 },
          { id: 2, title: "Zero stock", price: 100, stock: 0, quantity: 1 },
          { id: 3, title: "Valid Item", price: 100, stock: 2, quantity: 99 },
          { id: 3, title: "Duplicate ID", price: 100, stock: 2, quantity: 1 },
        ],
        coupon: "SAVE10",
      })
    );

    expect(mixed.items).toHaveLength(1);
    expect(mixed.items[0].id).toBe(3);
    expect(mixed.items[0].quantity).toBe(2); // clamped to stock
    expect(mixed.coupon).toBe(""); // subtotal $200 < $500

    window.localStorage.setItem(CART_STORAGE_KEY, "{{{broken");
    resetCartStoreCache();
    const { result } = renderHook(() => useCart());
    expect(result.current.items).toEqual([]);
    expect(result.current.subtotal).toBe(0);
  });

  it("automatically removes SAVE10 when subtotal falls below $500 and allows re-applying later", () => {
    const { result } = renderHook(() => useCart());

    // Reach $600 (2 x $300)
    act(() => {
      result.current.addItem(LAPTOP);
      result.current.addItem(LAPTOP);
    });
    expect(result.current.subtotal).toBe(600);

    // Apply lowercase save10
    act(() => {
      result.current.applyCoupon("  save10 ");
    });
    expect(result.current.coupon).toBe("SAVE10");
    expect(result.current.discount).toBe(60);
    expect(result.current.total).toBe(540);
    expect(result.current.couponFeedback?.type).toBe("success");

    // Decrease quantity -> subtotal drops to $300 (< $500)
    act(() => {
      result.current.updateQuantity(LAPTOP.id, -1);
    });
    expect(result.current.subtotal).toBe(300);
    expect(result.current.coupon).toBe("");
    expect(result.current.discount).toBe(0);
    expect(result.current.total).toBe(300);
    expect(result.current.couponFeedback?.type).toBe("removed");
    expect(result.current.couponMessage).toMatch(/removed/i);

    // Raise subtotal back to $500 ($300 + $200) and re-apply SAVE10
    act(() => {
      result.current.addItem(HEADPHONES);
    });
    expect(result.current.subtotal).toBe(500);

    act(() => {
      result.current.applyCoupon("SAVE10");
    });
    expect(result.current.coupon).toBe("SAVE10");
    expect(result.current.discount).toBe(50);
    expect(result.current.total).toBe(450);
    expect(result.current.couponFeedback?.type).toBe("success");
  });

  it("syncs cart updates across tabs via storage event without stale coupon success state", () => {
    const { result } = renderHook(() => useCart());

    act(() => {
      result.current.addItem(LAPTOP);
      result.current.addItem(HEADPHONES);
      result.current.applyCoupon("SAVE10");
    });
    expect(result.current.coupon).toBe("SAVE10");
    expect(result.current.couponFeedback?.type).toBe("success");

    // Simulate another tab lowering subtotal below $500 and dropping coupon
    act(() => {
      window.localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify({ items: [{ ...HEADPHONES, quantity: 1 }], coupon: "" })
      );
      window.dispatchEvent(
        new StorageEvent("storage", { key: CART_STORAGE_KEY })
      );
    });

    expect(result.current.subtotal).toBe(200);
    expect(result.current.coupon).toBe("");
    // Stale success message must NOT remain visible
    expect(result.current.couponFeedback).toBeNull();
  });

  it("calculates subtotal correctly across multiple items and decimal prices", () => {
    const totals = calculateCartTotals(
      [
        { id: 1, title: "A", price: 19.99, quantity: 3, stock: 10 },
        { id: 2, title: "B", price: 5.5, quantity: 2, stock: 10 },
      ],
      ""
    );
    expect(totals.subtotal).toBe(70.97);
    expect(totals.discount).toBe(0);
    expect(totals.total).toBe(70.97);
    expect(totals.itemCount).toBe(5);
  });
});
