"use client";
import { useState, useRef } from "react";
import {
  MIN_COUPON_SUBTOTAL,
  VALID_COUPON,
  getAmountRemainingForCoupon,
} from "@/utils/couponUtils";
import { ProductImage } from "@/components/ProductImage";
import { useDialogFocus } from "@/hooks/useDialogFocus";

export function CartDrawer({
  isOpen,
  onClose,
  items,
  coupon,
  couponFeedback,
  subtotal,
  discount,
  total,
  itemCount = 0,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onApplyCoupon,
  onRemoveCoupon,
}) {
  const [couponInput, setCouponInput] = useState("");
  const drawerRef = useRef(null);
  const closeButtonRef = useRef(null);

  useDialogFocus({
    isOpen,
    onClose,
    containerRef: drawerRef,
    initialFocusRef: closeButtonRef,
  });

  if (!isOpen) return null;

  function handleApply(e) {
    e.preventDefault();
    const applied = onApplyCoupon(couponInput);
    if (applied) {
      setCouponInput("");
    }
  }

  const isCouponApplied = coupon === VALID_COUPON;
  const amountRemaining = getAmountRemainingForCoupon(subtotal);
  const qualifiesForCoupon = subtotal >= MIN_COUPON_SUBTOTAL;
  const showRemovalNotice =
    !isCouponApplied && couponFeedback?.type === "removed";
  const showErrorNotice = !isCouponApplied && couponFeedback?.type === "error";
  const showSuccessNotice =
    isCouponApplied && couponFeedback?.type === "success";
  const showThresholdHint =
    items.length > 0 && !isCouponApplied && !showRemovalNotice;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <aside
        ref={drawerRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 h-full flex flex-col shadow-2xl focus:outline-none overflow-x-hidden"
      >
        <div className="flex items-center justify-between gap-2 px-4 sm:px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 min-w-0">
            <h2
              id="cart-drawer-title"
              className="font-heading text-lg font-bold text-slate-900 dark:text-white truncate"
            >
              Shopping Cart
            </h2>
            {itemCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-6 h-6 px-2 rounded-full bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900 text-xs font-bold shrink-0">
                {itemCount}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {items.length > 0 && onClearCart && (
              <button
                type="button"
                onClick={() => {
                  onClearCart();
                  setCouponInput("");
                }}
                className="h-9 px-2.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/35"
              >
                Clear cart
              </button>
            )}
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close shopping cart"
              className="inline-flex items-center justify-center h-9 px-3 text-sm font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/35 dark:focus-visible:ring-blue-400/40"
            >
              Close
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-4 sm:px-5 py-4 space-y-3">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4 py-12">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 flex items-center justify-center mb-3.5">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-7 h-7"
                  aria-hidden="true"
                >
                  <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                  <path d="M3 6h18" />
                  <path d="M16 10a4 4 0 0 1-8 0" />
                </svg>
              </div>
              <p className="font-heading text-base font-semibold text-slate-900 dark:text-white">
                Your cart is empty
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 max-w-xs">
                Browse CatalogCore and add products to start building your order.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 h-10 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400 text-white text-sm font-semibold cursor-pointer transition-colors shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
              >
                Continue shopping
              </button>
            </div>
          ) : (
            items.map((item) => {
              const categoryLabel = item.category
                ? item.category.replaceAll("-", " ")
                : "";
              const lineTotal = (item.price * item.quantity).toFixed(2);
              const atMaxStock = item.quantity >= item.stock;

              return (
                <div
                  key={item.id}
                  className="flex items-start gap-3 border border-slate-200 dark:border-slate-800 rounded-xl p-3 bg-slate-50/50 dark:bg-slate-950/40"
                >
                  <div className="relative w-16 h-16 shrink-0 rounded-lg bg-white border border-slate-200 dark:border-slate-800 p-1.5 flex items-center justify-center overflow-hidden">
                    <ProductImage
                      src={item.thumbnail}
                      alt={item.title}
                      fallbackIconClassName="w-6 h-6 text-slate-300"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="line-clamp-2 font-heading font-semibold text-sm text-slate-900 dark:text-white leading-snug">
                        {item.title}
                      </p>
                      <span className="shrink-0 font-heading font-bold text-sm text-slate-900 dark:text-white">
                        ${lineTotal}
                      </span>
                    </div>

                    {(categoryLabel || item.brand) && (
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                        {categoryLabel && (
                          <span className="capitalize">{categoryLabel}</span>
                        )}
                        {categoryLabel && item.brand && " · "}
                        {item.brand && <span>{item.brand}</span>}
                      </p>
                    )}

                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                      ${item.price.toFixed(2)} each ·{" "}
                      <span
                        className={
                          atMaxStock
                            ? "text-amber-600 dark:text-amber-400 font-medium"
                            : undefined
                        }
                      >
                        {atMaxStock
                          ? `Max stock (${item.stock})`
                          : `${item.stock} in stock`}
                      </span>
                    </p>

                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${item.title}`}
                          disabled={item.quantity <= 1}
                          onClick={() => onUpdateQuantity(item.id, -1)}
                          className="w-8 h-8 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600"
                        >
                          −
                        </button>
                        <span
                          aria-label={`Quantity ${item.quantity}`}
                          className="min-w-7 px-1 text-center text-sm font-semibold text-slate-900 dark:text-white"
                        >
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${item.title}`}
                          disabled={atMaxStock}
                          onClick={() => onUpdateQuantity(item.id, 1)}
                          className="w-8 h-8 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        aria-label={`Remove ${item.title} from cart`}
                        onClick={() => onRemoveItem(item.id)}
                        className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 hover:underline cursor-pointer rounded px-1.5 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {(items.length > 0 || showRemovalNotice) && (
          <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 px-4 sm:px-5 py-4 space-y-3.5">
            {showRemovalNotice && (
              <div
                role="status"
                aria-live="polite"
                className="flex items-start gap-2 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/80 px-3 py-2.5 text-xs text-amber-900 dark:text-amber-200"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400"
                  aria-hidden="true"
                >
                  <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
                  <path d="M12 9v4" />
                  <path d="M12 17h.01" />
                </svg>
                <span>{couponFeedback.message}</span>
              </div>
            )}

            {showThresholdHint &&
              (!qualifiesForCoupon ? (
                <div className="rounded-xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-900/70 px-3 py-2 text-xs text-blue-900 dark:text-blue-200">
                  Add{" "}
                  <span className="font-bold">
                    ${amountRemaining.toFixed(2)}
                  </span>{" "}
                  more to unlock 10% off with code{" "}
                  <span className="font-bold">{VALID_COUPON}</span>.
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 px-3 py-2 text-xs text-emerald-800 dark:text-emerald-200">
                  <span>
                    Eligible for 10% off with{" "}
                    <span className="font-bold">{VALID_COUPON}</span>.
                  </span>
                  <button
                    type="button"
                    onClick={() => onApplyCoupon(VALID_COUPON)}
                    className="shrink-0 font-bold text-emerald-700 dark:text-emerald-300 underline underline-offset-2 hover:text-emerald-900 dark:hover:text-emerald-100 cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40"
                  >
                    Apply now
                  </button>
                </div>
              ))}

            {items.length > 0 &&
              (isCouponApplied ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="flex items-center justify-between gap-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/80 px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-emerald-800 dark:text-emerald-200">
                      {coupon} applied (10% off)
                    </p>
                    {showSuccessNotice && (
                      <p className="text-[11px] text-emerald-700 dark:text-emerald-300 mt-0.5">
                        {couponFeedback.message}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onRemoveCoupon();
                      setCouponInput("");
                    }}
                    className="shrink-0 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer rounded px-1.5 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <form onSubmit={handleApply} className="flex gap-2">
                    <label htmlFor="coupon-input" className="sr-only">
                      Promo or coupon code
                    </label>
                    <input
                      id="coupon-input"
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder={`Promo code (${VALID_COUPON})`}
                      className="flex-1 min-w-0 h-10 border border-slate-300 dark:border-slate-700 rounded-xl px-3 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600/25 focus:border-blue-600 dark:focus:ring-blue-400/30 dark:focus:border-blue-400"
                    />
                    <button
                      type="submit"
                      className="shrink-0 h-10 px-4 bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400 text-white rounded-xl text-sm font-semibold cursor-pointer transition-colors shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40"
                    >
                      Apply
                    </button>
                  </form>

                  {showErrorNotice && (
                    <p
                      role="alert"
                      className="text-xs font-medium text-rose-600 dark:text-rose-400"
                    >
                      {couponFeedback.message}
                    </p>
                  )}
                </div>
              ))}

            {items.length > 0 && (
              <div className="space-y-2 pt-1 text-sm">
                <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    ${subtotal.toFixed(2)}
                  </span>
                </div>

                {discount > 0 && (
                  <div className="flex items-center justify-between text-emerald-700 dark:text-emerald-400">
                    <span>Discount ({coupon} — 10%)</span>
                    <span className="font-semibold">
                      -${discount.toFixed(2)}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800">
                  <span className="font-heading text-base font-bold text-slate-900 dark:text-white">
                    Total
                  </span>
                  <span className="font-heading text-xl font-bold tracking-tight text-blue-700 dark:text-blue-400">
                    ${total.toFixed(2)}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
