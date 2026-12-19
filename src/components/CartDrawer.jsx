"use client";
import { useState, useEffect } from "react";
import {
  MIN_COUPON_SUBTOTAL,
  VALID_COUPON,
  roundMoney,
} from "@/utils/cart";

export function CartDrawer({
  isOpen,
  onClose,
  items,
  coupon,
  couponMessage,
  subtotal,
  discount,
  total,
  onUpdateQuantity,
  onRemoveItem,
  onApplyCoupon,
  onRemoveCoupon,
}) {
  const [couponInput, setCouponInput] = useState("");

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  function handleApply(e) {
    e.preventDefault();
    onApplyCoupon(couponInput);
  }

  const isCouponApplied = coupon === VALID_COUPON;
  const amountRemaining = roundMoney(
    Math.max(0, MIN_COUPON_SUBTOTAL - subtotal)
  );
  const showCouponHint = items.length > 0 && !isCouponApplied;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40 dark:bg-black/60"
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white dark:bg-zinc-900 border-l border-stone-200 dark:border-zinc-800 text-stone-900 dark:text-zinc-100 h-full p-5 flex flex-col shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-stone-200 dark:border-zinc-800 pb-3 mb-4">
          <h2 className="text-lg font-semibold">Your Cart</h2>
          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-1 text-sm border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 rounded-lg hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer focus:outline-none focus:ring-2 focus:ring-zinc-900/20 focus:border-zinc-900 dark:focus:ring-zinc-100/25 dark:focus:border-zinc-400"
          >
            Close
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-3">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4 py-12">
              {/* Muted shopping bag icon */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-10 h-10 text-stone-400 dark:text-zinc-600 mb-3"
                aria-hidden="true"
              >
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                <path d="M3 6h18" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
              <p className="text-sm font-medium text-stone-900 dark:text-zinc-100">
                Your cart is empty.
              </p>
              <p className="mt-1 text-xs text-stone-500 dark:text-zinc-400">
                Add items from the catalog to get started.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-4 px-4 py-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 text-sm font-medium cursor-pointer focus:outline-none focus:ring-2 focus:ring-zinc-900/20 focus:border-zinc-900 dark:focus:ring-zinc-100/25 dark:focus:border-zinc-400"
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

              return (
                <div
                  key={item.id}
                  className="flex items-start gap-3 border border-stone-200 dark:border-zinc-800 rounded-xl p-3 bg-white dark:bg-zinc-900"
                >
                  {/* Thumbnail studio box */}
                  <div className="w-16 h-16 shrink-0 rounded-lg bg-stone-50 dark:bg-white border border-stone-200 dark:border-zinc-800 p-1.5 flex items-center justify-center overflow-hidden">
                    {item.thumbnail ? (
                      <img
                        src={item.thumbnail}
                        alt={item.title}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="w-6 h-6 text-stone-300 dark:text-zinc-400"
                        aria-hidden="true"
                      >
                        <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                        <circle cx="9" cy="9" r="2" />
                        <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                      </svg>
                    )}
                  </div>

                  {/* Product details and controls */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="line-clamp-2 font-medium text-sm text-stone-900 dark:text-zinc-100 leading-snug">
                        {item.title}
                      </p>
                      <span className="shrink-0 font-semibold text-sm text-stone-900 dark:text-zinc-100">
                        ${lineTotal}
                      </span>
                    </div>

                    {(categoryLabel || item.brand) && (
                      <p className="mt-0.5 text-xs text-stone-500 dark:text-zinc-400 truncate">
                        {categoryLabel && (
                          <span className="capitalize">{categoryLabel}</span>
                        )}
                        {categoryLabel && item.brand && " · "}
                        {item.brand && <span>{item.brand}</span>}
                      </p>
                    )}

                    <p className="mt-1 text-xs text-stone-600 dark:text-zinc-400">
                      ${item.price.toFixed(2)} each
                    </p>

                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${item.title}`}
                          disabled={item.quantity <= 1}
                          onClick={() => onUpdateQuantity(item.id, -1)}
                          className="w-7 h-7 border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 rounded-md hover:bg-stone-100 dark:hover:bg-zinc-800 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-zinc-900/20 focus:border-zinc-900 dark:focus:ring-zinc-100/25 dark:focus:border-zinc-400"
                        >
                          -
                        </button>
                        <span className="w-6 text-center text-sm font-medium">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${item.title}`}
                          disabled={item.quantity >= item.stock}
                          onClick={() => onUpdateQuantity(item.id, 1)}
                          className="w-7 h-7 border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 rounded-md hover:bg-stone-100 dark:hover:bg-zinc-800 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-zinc-900/20 focus:border-zinc-900 dark:focus:ring-zinc-100/25 dark:focus:border-zinc-400"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        className="text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline cursor-pointer focus:outline-none focus:ring-2 focus:ring-zinc-900/20 dark:focus:ring-zinc-100/25 rounded px-1 py-0.5"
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

        <div className="border-t border-stone-200 dark:border-zinc-800 pt-4 mt-4 space-y-3">
          {/* One-line SAVE10 threshold hint */}
          {showCouponHint &&
            (subtotal < MIN_COUPON_SUBTOTAL ? (
              <p className="bg-stone-100 dark:bg-zinc-800/70 text-stone-700 dark:text-zinc-300 rounded-lg px-3 py-2 text-xs">
                Add ${amountRemaining.toFixed(2)} more to unlock 10% off with
                code <span className="font-semibold">{VALID_COUPON}</span>.
              </p>
            ) : (
              <p className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900 rounded-lg px-3 py-2 text-xs">
                You qualify for 10% off! Enter{" "}
                <span className="font-semibold">{VALID_COUPON}</span> below.
              </p>
            ))}

          <form onSubmit={handleApply} className="flex gap-2">
            <label htmlFor="coupon-input" className="sr-only">
              Coupon code
            </label>
            <input
              id="coupon-input"
              type="text"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              placeholder={`Coupon code (${VALID_COUPON})`}
              className="flex-1 border border-stone-300 dark:border-zinc-700 rounded-lg px-2.5 py-1.5 text-sm bg-stone-50 focus:bg-white dark:bg-zinc-950 dark:focus:bg-zinc-950 text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-900/20 focus:border-zinc-900 dark:focus:ring-zinc-100/25 dark:focus:border-zinc-400"
            />
            <button
              type="submit"
              className="px-3.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 rounded-lg text-sm font-medium cursor-pointer focus:outline-none focus:ring-2 focus:ring-zinc-900/20 dark:focus:ring-zinc-100/25"
            >
              Apply
            </button>
          </form>

          {coupon && (
            <button
              type="button"
              onClick={() => {
                onRemoveCoupon();
                setCouponInput("");
              }}
              className="text-xs text-rose-600 dark:text-rose-400 hover:underline cursor-pointer focus:outline-none focus:ring-2 focus:ring-zinc-900/20 dark:focus:ring-zinc-100/25 rounded"
            >
              Remove coupon ({coupon})
            </button>
          )}

          {couponMessage && (
            <p
              aria-live="polite"
              className={`text-xs ${
                couponMessage.includes("applied")
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-rose-600 dark:text-rose-400"
              }`}
            >
              {couponMessage}
            </p>
          )}

          <div className="text-sm space-y-2 pt-1">
            <div className="flex justify-between text-stone-600 dark:text-zinc-400">
              <span>Subtotal</span>
              <span className="font-medium text-stone-900 dark:text-zinc-100">
                ${subtotal.toFixed(2)}
              </span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                <span>Discount ({coupon})</span>
                <span className="font-medium">-${discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between font-semibold text-base text-stone-900 dark:text-zinc-100 border-t border-stone-200 dark:border-zinc-800 pt-2.5">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
