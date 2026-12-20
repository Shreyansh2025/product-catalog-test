export const MIN_COUPON_SUBTOTAL = 500;
export const VALID_COUPON = "SAVE10";
export const COUPON_DISCOUNT_RATE = 0.1;

export function roundMoney(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  const rounded = Math.round((num + Number.EPSILON) * 100) / 100;
  return Object.is(rounded, -0) ? 0 : rounded;
}

export function normalizeCouponCode(code) {
  if (typeof code !== "string") return "";
  return code.trim().toUpperCase();
}

export function isCouponEligible(subtotal) {
  return roundMoney(subtotal) >= MIN_COUPON_SUBTOTAL;
}

export function getAmountRemainingForCoupon(subtotal) {
  return roundMoney(Math.max(0, MIN_COUPON_SUBTOTAL - roundMoney(subtotal)));
}

export function calculateDiscount(subtotal, coupon) {
  const safeSubtotal = roundMoney(subtotal);
  if (
    normalizeCouponCode(coupon) === VALID_COUPON &&
    safeSubtotal >= MIN_COUPON_SUBTOTAL
  ) {
    return roundMoney(safeSubtotal * COUPON_DISCOUNT_RATE);
  }
  return 0;
}

export function evaluateCouponApplication(code, subtotal, currentCoupon = "") {
  const normalized = normalizeCouponCode(code);
  const safeSubtotal = roundMoney(subtotal);

  if (!normalized) {
    return {
      ok: false,
      coupon: normalizeCouponCode(currentCoupon) === VALID_COUPON && isCouponEligible(safeSubtotal)
        ? VALID_COUPON
        : "",
      feedback: {
        type: "error",
        message: "Please enter a coupon code.",
      },
    };
  }

  if (normalized !== VALID_COUPON) {
    return {
      ok: false,
      coupon:
        normalizeCouponCode(currentCoupon) === VALID_COUPON &&
        isCouponEligible(safeSubtotal)
          ? VALID_COUPON
          : "",
      feedback: {
        type: "error",
        message: `Invalid coupon code. Use ${VALID_COUPON} for 10% off orders $${MIN_COUPON_SUBTOTAL}+.`,
      },
    };
  }

  if (!isCouponEligible(safeSubtotal)) {
    const remaining = getAmountRemainingForCoupon(safeSubtotal);
    return {
      ok: false,
      coupon: "",
      feedback: {
        type: "error",
        message: `${VALID_COUPON} requires a subtotal of $${MIN_COUPON_SUBTOTAL.toFixed(2)} or more. Add $${remaining.toFixed(2)} more to qualify.`,
      },
    };
  }

  if (normalizeCouponCode(currentCoupon) === VALID_COUPON) {
    return {
      ok: true,
      coupon: VALID_COUPON,
      feedback: {
        type: "success",
        message: `${VALID_COUPON} is already applied (10% off).`,
      },
    };
  }

  return {
    ok: true,
    coupon: VALID_COUPON,
    feedback: {
      type: "success",
      message: `${VALID_COUPON} applied! 10% discount unlocked.`,
    },
  };
}

export function reconcileCouponWithSubtotal(currentCoupon, nextSubtotal) {
  const hadCoupon = normalizeCouponCode(currentCoupon) === VALID_COUPON;
  if (!hadCoupon) {
    return { coupon: "", wasAutoRemoved: false, feedback: null };
  }

  if (!isCouponEligible(nextSubtotal)) {
    return {
      coupon: "",
      wasAutoRemoved: true,
      feedback: {
        type: "removed",
        message: `${VALID_COUPON} was automatically removed because your subtotal dropped below $${MIN_COUPON_SUBTOTAL.toFixed(2)}.`,
      },
    };
  }

  return { coupon: VALID_COUPON, wasAutoRemoved: false, feedback: null };
}
