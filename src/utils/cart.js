export const MIN_COUPON_SUBTOTAL = 500;
export const VALID_COUPON = "SAVE10";

export function roundMoney(value) {
  return Math.round(value * 100) / 100;
}

export function calculateCartTotals(items, coupon) {
  const subtotal = roundMoney(
    items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  );
  const discount =
    coupon === VALID_COUPON && subtotal >= MIN_COUPON_SUBTOTAL
      ? roundMoney(subtotal * 0.1)
      : 0;
  const total = roundMoney(subtotal - discount);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return { subtotal, discount, total, itemCount };
}