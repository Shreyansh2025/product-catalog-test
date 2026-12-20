import {
  MIN_COUPON_SUBTOTAL,
  VALID_COUPON,
  COUPON_DISCOUNT_RATE,
  roundMoney,
  normalizeCouponCode,
  isCouponEligible,
  calculateDiscount,
  reconcileCouponWithSubtotal,
} from "@/utils/couponUtils";

export {
  MIN_COUPON_SUBTOTAL,
  VALID_COUPON,
  COUPON_DISCOUNT_RATE,
  roundMoney,
};

export const CART_STORAGE_KEY = "product-catalog-cart";
export const EMPTY_CART = Object.freeze({ items: [], coupon: "" });

export function sanitizeCartItem(rawItem) {
  if (!rawItem || typeof rawItem !== "object") return null;

  const { id } = rawItem;
  if (id === null || id === undefined || id === "") return null;

  const title = typeof rawItem.title === "string" ? rawItem.title.trim() : "";
  if (!title) return null;

  const price = Number(rawItem.price);
  if (!Number.isFinite(price) || price < 0) return null;

  const stockNum = Number(rawItem.stock);
  if (!Number.isFinite(stockNum) || Math.floor(stockNum) < 1) return null;
  const stock = Math.floor(stockNum);

  const qtyNum = Number(rawItem.quantity);
  const rawQuantity = Number.isFinite(qtyNum) ? Math.floor(qtyNum) : 1;
  const quantity = Math.min(stock, Math.max(1, rawQuantity));

  return {
    id,
    title,
    price: roundMoney(price),
    thumbnail: typeof rawItem.thumbnail === "string" ? rawItem.thumbnail : "",
    brand: typeof rawItem.brand === "string" ? rawItem.brand : "",
    category: typeof rawItem.category === "string" ? rawItem.category : "",
    stock,
    quantity,
  };
}

export function calculateCartTotals(items, coupon = "") {
  const safeItems = Array.isArray(items) ? items : [];

  const subtotal = roundMoney(
    safeItems.reduce((sum, item) => {
      const price = Number(item?.price);
      const quantity = Number(item?.quantity);
      if (!Number.isFinite(price) || !Number.isFinite(quantity)) return sum;
      return sum + price * quantity;
    }, 0)
  );

  const discount = calculateDiscount(subtotal, coupon);
  const total = roundMoney(Math.max(0, subtotal - discount));
  const itemCount = safeItems.reduce((sum, item) => {
    const quantity = Number(item?.quantity);
    return Number.isFinite(quantity) && quantity > 0
      ? sum + Math.floor(quantity)
      : sum;
  }, 0);

  return { subtotal, discount, total, itemCount };
}

export function sanitizeCartState(parsed) {
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return EMPTY_CART;
  }

  const items = [];
  const seenIds = new Set();

  if (Array.isArray(parsed.items)) {
    for (const rawItem of parsed.items) {
      const clean = sanitizeCartItem(rawItem);
      if (clean && !seenIds.has(clean.id)) {
        seenIds.add(clean.id);
        items.push(clean);
      }
    }
  }

  const { subtotal } = calculateCartTotals(items, "");
  const normalizedCoupon = normalizeCouponCode(parsed.coupon);
  const coupon =
    normalizedCoupon === VALID_COUPON && isCouponEligible(subtotal)
      ? VALID_COUPON
      : "";

  return { items, coupon };
}

export function parseStoredCart(rawJson) {
  if (typeof rawJson !== "string" || rawJson.trim() === "") {
    return EMPTY_CART;
  }

  try {
    const parsed = JSON.parse(rawJson);
    return sanitizeCartState(parsed);
  } catch {
    return EMPTY_CART;
  }
}

export function addItemToCart(cartState, product) {
  const cleanProduct = sanitizeCartItem({ ...product, quantity: 1 });
  if (!cleanProduct) {
    return { cart: cartState, added: false, wasAutoRemoved: false, feedback: null };
  }

  const existing = cartState.items.find((item) => item.id === cleanProduct.id);
  if (existing && existing.quantity >= cleanProduct.stock) {
    return { cart: cartState, added: false, wasAutoRemoved: false, feedback: null };
  }

  const nextItems = existing
    ? cartState.items.map((item) =>
        item.id === cleanProduct.id
          ? {
              ...item,
              price: cleanProduct.price,
              stock: cleanProduct.stock,
              quantity: Math.min(cleanProduct.stock, item.quantity + 1),
            }
          : item
      )
    : [...cartState.items, cleanProduct];

  const { subtotal } = calculateCartTotals(nextItems, "");
  const { coupon, wasAutoRemoved, feedback } = reconcileCouponWithSubtotal(
    cartState.coupon,
    subtotal
  );

  return {
    cart: { items: nextItems, coupon },
    added: true,
    wasAutoRemoved,
    feedback,
  };
}

export function updateCartItemQuantity(cartState, id, delta) {
  const numericDelta = Number(delta);
  if (!Number.isFinite(numericDelta) || numericDelta === 0) {
    return { cart: cartState, wasAutoRemoved: false, feedback: null };
  }

  let changed = false;
  const nextItems = cartState.items.map((item) => {
    if (item.id !== id) return item;
    const nextQty = Math.min(
      item.stock,
      Math.max(1, Math.floor(item.quantity + numericDelta))
    );
    if (nextQty !== item.quantity) {
      changed = true;
      return { ...item, quantity: nextQty };
    }
    return item;
  });

  if (!changed) {
    return { cart: cartState, wasAutoRemoved: false, feedback: null };
  }

  const { subtotal } = calculateCartTotals(nextItems, "");
  const { coupon, wasAutoRemoved, feedback } = reconcileCouponWithSubtotal(
    cartState.coupon,
    subtotal
  );

  return {
    cart: { items: nextItems, coupon },
    wasAutoRemoved,
    feedback,
  };
}

export function removeCartItem(cartState, id) {
  const nextItems = cartState.items.filter((item) => item.id !== id);
  if (nextItems.length === cartState.items.length) {
    return { cart: cartState, wasAutoRemoved: false, feedback: null };
  }

  const { subtotal } = calculateCartTotals(nextItems, "");
  const { coupon, wasAutoRemoved, feedback } = reconcileCouponWithSubtotal(
    cartState.coupon,
    subtotal
  );

  return {
    cart: { items: nextItems, coupon },
    wasAutoRemoved,
    feedback,
  };
}
