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
      className="fixed inset-0 z-50 flex justify-end bg-black/40"
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white text-gray-900 h-full p-5 flex flex-col shadow-xl"
      >
        <div className="flex items-center justify-between border-b pb-3 mb-4">
          <h2 className="text-lg font-semibold">Your Cart</h2>
          <button
            type="button"
            onClick={onClose}
            className="px-2 py-1 text-sm border rounded hover:bg-gray-100 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Close
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-3">
          {items.length === 0 ? (
            <p className="text-gray-500 text-sm">Your cart is empty.</p>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 border border-gray-200 rounded p-2"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{item.title}</p>
                  <p className="text-xs text-gray-600">
                    ${item.price.toFixed(2)} (Stock: {item.stock})
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label={`Decrease quantity of ${item.title}`}
                    disabled={item.quantity <= 1}
                    onClick={() => onUpdateQuantity(item.id, -1)}
                    className="w-7 h-7 border rounded disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                    className="w-7 h-7 border rounded disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onRemoveItem(item.id)}
                  className="text-xs text-red-600 hover:underline cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
                >
                  Remove
                </button>
              </div>
            ))
          )}
        </div>

        <div className="border-t pt-4 mt-4 space-y-3">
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
              className="flex-1 border border-gray-300 rounded px-2 py-1.5 text-sm bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="px-3 py-1.5 bg-gray-900 text-white rounded text-sm cursor-pointer hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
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
              className="text-xs text-blue-600 hover:underline cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
            >
              Remove coupon ({coupon})
            </button>
          )}

          {couponMessage && (
            <p aria-live="polite" className="text-xs text-amber-700">
              {couponMessage}
            </p>
          )}

          <div className="text-sm space-y-1">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-green-700">
              <span>Discount</span>
              <span>-${discount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-semibold text-base border-t pt-1">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
