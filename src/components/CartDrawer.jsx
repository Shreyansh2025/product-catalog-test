"use client";
import { useState, useEffect } from "react";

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
            className="px-2 py-1 text-sm border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 rounded hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer focus:outline-none focus:ring-2 focus:ring-zinc-900/20 focus:border-zinc-900 dark:focus:ring-zinc-100/25 dark:focus:border-zinc-400"
          >
            Close
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-3">
          {items.length === 0 ? (
            <p className="text-stone-600 dark:text-zinc-400 text-sm">
              Your cart is empty.
            </p>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 border border-stone-200 dark:border-zinc-800 rounded p-2"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{item.title}</p>
                  <p className="text-xs text-stone-600 dark:text-zinc-400">
                    ${item.price.toFixed(2)} (Stock: {item.stock})
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label={`Decrease quantity of ${item.title}`}
                    disabled={item.quantity <= 1}
                    onClick={() => onUpdateQuantity(item.id, -1)}
                    className="w-7 h-7 border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 rounded hover:bg-stone-100 dark:hover:bg-zinc-800 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-zinc-900/20 focus:border-zinc-900 dark:focus:ring-zinc-100/25 dark:focus:border-zinc-400"
                  >
                    -
                  </button>
                  <span className="w-6 text-center text-sm">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    aria-label={`Increase quantity of ${item.title}`}
                    disabled={item.quantity >= item.stock}
                    onClick={() => onUpdateQuantity(item.id, 1)}
                    className="w-7 h-7 border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 rounded hover:bg-stone-100 dark:hover:bg-zinc-800 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-zinc-900/20 focus:border-zinc-900 dark:focus:ring-zinc-100/25 dark:focus:border-zinc-400"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onRemoveItem(item.id)}
                  className="text-xs text-rose-600 dark:text-rose-400 hover:underline cursor-pointer focus:outline-none focus:ring-2 focus:ring-zinc-900/20 dark:focus:ring-zinc-100/25 rounded"
                >
                  Remove
                </button>
              </div>
            ))
          )}
        </div>

        <div className="border-t border-stone-200 dark:border-zinc-800 pt-4 mt-4 space-y-3">
          <form onSubmit={handleApply} className="flex gap-2">
            <label htmlFor="coupon-input" className="sr-only">
              Coupon code
            </label>
            <input
              id="coupon-input"
              type="text"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              placeholder="Coupon code (SAVE10)"
              className="flex-1 border border-stone-300 dark:border-zinc-700 rounded px-2 py-1.5 text-sm bg-stone-50 focus:bg-white dark:bg-zinc-950 dark:focus:bg-zinc-950 text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-900/20 focus:border-zinc-900 dark:focus:ring-zinc-100/25 dark:focus:border-zinc-400"
            />
            <button
              type="submit"
              className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 rounded text-sm font-medium cursor-pointer focus:outline-none focus:ring-2 focus:ring-zinc-900/20 dark:focus:ring-zinc-100/25"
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

          <div className="text-sm space-y-1">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
              <span>Discount</span>
              <span>-${discount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-semibold text-base border-t border-stone-200 dark:border-zinc-800 pt-1">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
