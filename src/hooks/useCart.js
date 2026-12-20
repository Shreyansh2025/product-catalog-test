import { useState, useMemo, useCallback, useSyncExternalStore } from "react";
import {
  CART_STORAGE_KEY,
  EMPTY_CART,
  VALID_COUPON,
  calculateCartTotals,
  parseStoredCart,
  addItemToCart,
  updateCartItemQuantity,
  removeCartItem,
} from "@/utils/cart";
import { evaluateCouponApplication } from "@/utils/couponUtils";

const listeners = new Set();
let cachedRaw = undefined;
let cachedCart = EMPTY_CART;

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

function getSafeStorage() {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function readCartFromStorage() {
  const storage = getSafeStorage();
  if (!storage) return EMPTY_CART;

  try {
    const raw = storage.getItem(CART_STORAGE_KEY);
    if (raw === cachedRaw) return cachedCart;

    cachedRaw = raw;
    cachedCart = parseStoredCart(raw);
    return cachedCart;
  } catch {
    cachedRaw = undefined;
    cachedCart = EMPTY_CART;
    return cachedCart;
  }
}

function writeCartToStorage(nextCart) {
  const raw = JSON.stringify(nextCart);
  cachedRaw = raw;
  cachedCart = nextCart;

  const storage = getSafeStorage();
  if (storage) {
    try {
      storage.setItem(CART_STORAGE_KEY, raw);
    } catch {
      // Storage may be unavailable or full; keep in-memory state updated.
    }
  }

  notifyListeners();
}

function subscribe(listener) {
  listeners.add(listener);

  if (typeof window === "undefined") {
    return () => {
      listeners.delete(listener);
    };
  }

  function handleStorage(event) {
    if (event.key === CART_STORAGE_KEY || event.key === null) {
      cachedRaw = undefined;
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

export function resetCartStoreCache() {
  cachedRaw = undefined;
  cachedCart = EMPTY_CART;
}

export function useCart() {
  const cart = useSyncExternalStore(
    subscribe,
    readCartFromStorage,
    getServerSnapshot
  );
  const [couponFeedback, setCouponFeedback] = useState(null);

  const { items, coupon } = cart;
  const { subtotal, discount, total, itemCount } = useMemo(
    () => calculateCartTotals(items, coupon),
    [items, coupon]
  );

  // Guarantee applied-coupon success and coupon-removal warning never conflict
  const resolvedCouponFeedback = useMemo(() => {
    if (!couponFeedback) return null;
    if (coupon === VALID_COUPON && couponFeedback.type === "removed") {
      return null;
    }
    if (coupon !== VALID_COUPON && couponFeedback.type === "success") {
      return null;
    }
    return couponFeedback;
  }, [coupon, couponFeedback]);

  const addItem = useCallback((product) => {
    const current = readCartFromStorage();
    const result = addItemToCart(current, product);
    if (!result.added) return false;

    writeCartToStorage(result.cart);
    if (result.wasAutoRemoved && result.feedback) {
      setCouponFeedback(result.feedback);
    }
    return true;
  }, []);

  const updateQuantity = useCallback((id, delta) => {
    const current = readCartFromStorage();
    const result = updateCartItemQuantity(current, id, delta);
    if (result.cart === current) return;

    writeCartToStorage(result.cart);
    if (result.wasAutoRemoved && result.feedback) {
      setCouponFeedback(result.feedback);
    }
  }, []);

  const removeItem = useCallback((id) => {
    const current = readCartFromStorage();
    const result = removeCartItem(current, id);
    if (result.cart === current) return;

    writeCartToStorage(result.cart);
    if (result.wasAutoRemoved && result.feedback) {
      setCouponFeedback(result.feedback);
    } else if (result.cart.items.length === 0) {
      setCouponFeedback(null);
    }
  }, []);

  const clearCart = useCallback(() => {
    writeCartToStorage(EMPTY_CART);
    setCouponFeedback(null);
  }, []);

  const applyCoupon = useCallback((code) => {
    const current = readCartFromStorage();
    const { subtotal: currentSubtotal } = calculateCartTotals(
      current.items,
      ""
    );
    const evaluation = evaluateCouponApplication(
      code,
      currentSubtotal,
      current.coupon
    );

    if (evaluation.coupon !== current.coupon) {
      writeCartToStorage({ items: current.items, coupon: evaluation.coupon });
    }
    setCouponFeedback(evaluation.feedback);
    return evaluation.ok;
  }, []);

  const removeCoupon = useCallback(() => {
    const current = readCartFromStorage();
    if (current.coupon !== "") {
      writeCartToStorage({ items: current.items, coupon: "" });
    }
    setCouponFeedback(null);
  }, []);

  const clearCouponFeedback = useCallback(() => {
    setCouponFeedback(null);
  }, []);

  return {
    items,
    coupon,
    couponFeedback: resolvedCouponFeedback,
    couponMessage: resolvedCouponFeedback?.message || "",
    subtotal,
    discount,
    total,
    itemCount,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    applyCoupon,
    removeCoupon,
    clearCouponFeedback,
  };
}
