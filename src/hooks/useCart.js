import { useState, useSyncExternalStore } from "react";
import {
  MIN_COUPON_SUBTOTAL,
  VALID_COUPON,
  calculateCartTotals,
} from "@/utils/cart";

const STORAGE_KEY = "product-catalog-cart";
const EMPTY_CART = { items: [], coupon: "" };

const listeners = new Set();
let cachedRaw = null;
let cachedCart = EMPTY_CART;

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

function readCartFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedCart;
    cachedRaw = raw;

    if (!raw) {
      cachedCart = EMPTY_CART;
      return cachedCart;
    }

    const parsed = JSON.parse(raw);
    const items = Array.isArray(parsed.items)
      ? parsed.items
          .filter((item) => item && item.id != null && item.stock > 0)
          .map((item) => ({
            ...item,
            quantity: Math.min(
              item.stock,
              Math.max(1, Number(item.quantity) || 1)
            ),
          }))
      : [];

    const { subtotal } = calculateCartTotals(items, "");
    const coupon =
      parsed.coupon === VALID_COUPON && subtotal >= MIN_COUPON_SUBTOTAL
        ? VALID_COUPON
        : "";

    cachedCart = { items, coupon };
    return cachedCart;
  } catch {
    cachedCart = EMPTY_CART;
    return cachedCart;
  }
}

function writeCartToStorage(nextCart) {
  const raw = JSON.stringify(nextCart);
  cachedRaw = raw;
  cachedCart = nextCart;

  try {
    localStorage.setItem(STORAGE_KEY, raw);
  } catch {}

  notifyListeners();
}

function subscribe(listener) {
  listeners.add(listener);

  function handleStorage(event) {
    if (event.key === STORAGE_KEY) {
      cachedRaw = null;
      listener();
    }
  }

  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function getServerSnapshot() {
  return EMPTY_CART;
}

export function useCart() {
  const cart = useSyncExternalStore(
    subscribe,
    readCartFromStorage,
    getServerSnapshot
  );
  const [couponMessage, setCouponMessage] = useState("");

  const { items, coupon } = cart;
  const { subtotal, discount, total, itemCount } = calculateCartTotals(
    items,
    coupon
  );

  function updateCartItems(nextItems) {
    const current = readCartFromStorage();
    const { subtotal: nextSubtotal } = calculateCartTotals(nextItems, "");

    let nextCoupon = current.coupon;
    if (
      current.coupon === VALID_COUPON &&
      nextSubtotal < MIN_COUPON_SUBTOTAL
    ) {
      nextCoupon = "";
      setCouponMessage(
        `SAVE10 was removed because your subtotal dropped below $${MIN_COUPON_SUBTOTAL}.`
      );
    }

    writeCartToStorage({ items: nextItems, coupon: nextCoupon });
  }

  function addItem(product) {
    if (product.stock <= 0) return;

    const current = readCartFromStorage();
    const existing = current.items.find((item) => item.id === product.id);

    const nextItems = existing
      ? current.items.map((item) =>
          item.id === product.id
            ? { ...item, quantity: Math.min(item.stock, item.quantity + 1) }
            : item
        )
      : [
          ...current.items,
          {
            id: product.id,
            title: product.title,
            price: product.price,
            thumbnail: product.thumbnail,
            brand: product.brand || "",
            category: product.category || "",
            stock: product.stock,
            quantity: 1,
          },
        ];

    updateCartItems(nextItems);
  }

  function updateQuantity(id, delta) {
    const current = readCartFromStorage();
    const nextItems = current.items.map((item) =>
      item.id === id
        ? {
            ...item,
            quantity: Math.min(item.stock, Math.max(1, item.quantity + delta)),
          }
        : item
    );

    updateCartItems(nextItems);
  }

  function removeItem(id) {
    const current = readCartFromStorage();
    const nextItems = current.items.filter((item) => item.id !== id);
    updateCartItems(nextItems);
  }

  function applyCoupon(code) {
    const current = readCartFromStorage();
    const { subtotal: currentSubtotal } = calculateCartTotals(
      current.items,
      ""
    );
    const cleaned = code.trim().toUpperCase();

    if (cleaned !== VALID_COUPON) {
      setCouponMessage("Invalid coupon code.");
      return;
    }
    if (currentSubtotal < MIN_COUPON_SUBTOTAL) {
      setCouponMessage(
        `SAVE10 requires a subtotal of $${MIN_COUPON_SUBTOTAL} or more.`
      );
      return;
    }

    writeCartToStorage({ items: current.items, coupon: VALID_COUPON });
    setCouponMessage("SAVE10 applied! 10% off.");
  }

  function removeCoupon() {
    const current = readCartFromStorage();
    writeCartToStorage({ items: current.items, coupon: "" });
    setCouponMessage("");
  }

  return {
    items,
    coupon,
    couponMessage,
    subtotal,
    discount,
    total,
    itemCount,
    addItem,
    updateQuantity,
    removeItem,
    applyCoupon,
    removeCoupon,
  };
}
