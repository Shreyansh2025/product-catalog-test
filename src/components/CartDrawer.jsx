"use client";
import { useState } from "react";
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
  onSelectItem,
}) {
  const [couponInput, setCouponInput] = useState("");

  useDialogFocus({ isOpen, onClose });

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
      className="fixed inset-0 z-50 flex justify-end bg-black/50"
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white dark:bg-zinc-950 border-l border-stone-200 dark:border-zinc-800 text-stone-900 dark:text-zinc-100 h-full flex flex-col shadow-xl overflow-x-hidden"
      >
        <div className="flex items-center justify-between gap-2 px-5 py-3.5 border-b border-stone-200 dark:border-zinc-800">
          <div className="flex items-center gap-2 min-w-0">
            <h2
              id="cart-drawer-title"
              className="text-base font-semibold text-stone-900 dark:text-zinc-100 truncate"
            >
              Shopping Cart
            </h2>
            {itemCount > 0 && (
              <span className="text-xs font-medium text-stone-500 dark:text-zinc-400 shrink-0">
                ({itemCount})
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {items.length > 0 && onClearCart && (
              <button
                type="button"
                onClick={() => {
                  onClearCart();
                  setCouponInput("");
                }}
                className="px-2 py-1 text-xs font-medium text-stone-500 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-md cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/20 dark:focus-visible:ring-zinc-100/25"
              >
                Clear cart
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close shopping cart"
              className="px-2 py-1 text-sm font-medium text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 rounded-md cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/20 dark:focus-visible:ring-zinc-100/25"
            >
              Close
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4 py-12">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-8 h-8 text-stone-400 dark:text-zinc-600 mb-3"
                aria-hidden="true"
              >
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                <path d="M3 6h18" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
              <p className="text-sm font-medium text-stone-900 dark:text-zinc-100">
                Your cart is empty
              </p>
              <p className="mt-1 text-xs text-stone-500 dark:text-zinc-400 max-w-xs">
                Add products from the catalog to see them here.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-4 h-9 px-4 rounded-md border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/20 dark:focus-visible:ring-zinc-100/25"
              >
                Continue shopping
              </button>
            </div>
          ) : (
            <div className="divide-y divide-stone-200 dark:divide-zinc-800">
              {items.map((item) => {
                const categoryLabel = item.category
                  ? item.category.replaceAll("-", " ")
                  : "";
                const lineTotal = (item.price * item.quantity).toFixed(2);
                const atMaxStock = item.quantity >= item.stock;

                return (
                  <div key={item.id} className="py-4 flex items-start gap-3">
                    {onSelectItem ? (
                      <button
                        type="button"
                        onClick={() => onSelectItem(item)}
                        aria-label={`View details for ${item.title}`}
                        className="group relative w-16 h-16 shrink-0 rounded-md bg-stone-100/80 dark:bg-white border border-stone-200 dark:border-zinc-800 hover:border-stone-300 dark:hover:border-zinc-600 p-1.5 flex items-center justify-center overflow-hidden cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/25 dark:focus-visible:ring-zinc-100/30"
                      >
                        <ProductImage
                          src={item.thumbnail}
                          alt={item.title}
                          className="max-h-full max-w-full object-contain transition-transform duration-200 group-hover:scale-[1.04]"
                          fallbackIconClassName="w-6 h-6 text-stone-300"
                        />
                      </button>
                    ) : (
                      <div className="relative w-16 h-16 shrink-0 rounded-md bg-stone-100/80 dark:bg-white border border-stone-200 dark:border-zinc-800 p-1.5 flex items-center justify-center overflow-hidden">
                        <ProductImage
                          src={item.thumbnail}
                          alt={item.title}
                          fallbackIconClassName="w-6 h-6 text-stone-300"
                        />
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        {onSelectItem ? (
                          <button
                            type="button"
                            onClick={() => onSelectItem(item)}
                            className="min-w-0 text-left line-clamp-2 font-medium text-sm text-stone-900 dark:text-zinc-100 leading-snug cursor-pointer hover:underline underline-offset-2 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/20 dark:focus-visible:ring-zinc-100/25"
                          >
                            {item.title}
                          </button>
                        ) : (
                          <p className="line-clamp-2 font-medium text-sm text-stone-900 dark:text-zinc-100 leading-snug">
                            {item.title}
                          </p>
                        )}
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

                      <p className="mt-1 text-xs text-stone-500 dark:text-zinc-400">
                        ${item.price.toFixed(2)} each ·{" "}
                        <span
                          className={
                            atMaxStock
                              ? "text-amber-700 dark:text-amber-400 font-medium"
                              : undefined
                          }
                        >
                          {atMaxStock
                            ? `Max stock (${item.stock})`
                            : `${item.stock} in stock`}
                        </span>
                      </p>

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center rounded-md border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${item.title}`}
                            disabled={item.quantity <= 1}
                            onClick={() => onUpdateQuantity(item.id, -1)}
                            className="w-7 h-7 flex items-center justify-center text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-stone-900/30"
                          >
                            −
                          </button>
                          <span
                            aria-label={`Quantity ${item.quantity}`}
                            className="min-w-7 px-1 text-center text-xs font-medium text-stone-900 dark:text-zinc-100"
                          >
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity of ${item.title}`}
                            disabled={atMaxStock}
                            onClick={() => onUpdateQuantity(item.id, 1)}
                            className="w-7 h-7 flex items-center justify-center text-stone-700 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-stone-900/30"
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          aria-label={`Remove ${item.title} from cart`}
                          onClick={() => onRemoveItem(item.id)}
                          className="text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline cursor-pointer rounded px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/30"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {(items.length > 0 || showRemovalNotice) && (
          <div className="border-t border-stone-200 dark:border-zinc-800 bg-stone-50/70 dark:bg-zinc-900/40 px-5 py-4 space-y-3">
            {showRemovalNotice && (
              <div
                role="status"
                aria-live="polite"
                className="flex items-start gap-2 rounded-md bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/60 px-3 py-2 text-xs text-amber-800 dark:text-amber-300"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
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
                <p className="rounded-md bg-stone-100 dark:bg-zinc-900 px-3 py-2 text-xs text-stone-600 dark:text-zinc-400">
                  Add{" "}
                  <span className="font-medium text-stone-900 dark:text-zinc-200">
                    ${amountRemaining.toFixed(2)}
                  </span>{" "}
                  more for 10% off with code{" "}
                  <span className="font-medium text-stone-900 dark:text-zinc-200">
                    {VALID_COUPON}
                  </span>
                  .
                </p>
              ) : (
                <div className="flex items-center justify-between gap-2 rounded-md bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900/60 px-3 py-2 text-xs text-emerald-800 dark:text-emerald-300">
                  <span>
                    10% off available with{" "}
                    <span className="font-semibold">{VALID_COUPON}</span>.
                  </span>
                  <button
                    type="button"
                    onClick={() => onApplyCoupon(VALID_COUPON)}
                    className="shrink-0 font-medium underline underline-offset-2 hover:opacity-80 cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/30"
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
                  className="flex items-center justify-between gap-2 rounded-md bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900/60 px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-emerald-800 dark:text-emerald-300">
                      {coupon} applied (10% off)
                    </p>
                    {showSuccessNotice && (
                      <p className="text-[11px] text-emerald-700/90 dark:text-emerald-400/90 mt-0.5">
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
                    className="shrink-0 text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline cursor-pointer rounded px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/30"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <form onSubmit={handleApply} className="flex gap-2">
                    <label htmlFor="coupon-input" className="sr-only">
                      Promo or coupon code
                    </label>
                    <input
                      id="coupon-input"
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder={`Coupon code (${VALID_COUPON})`}
                      className="flex-1 min-w-0 h-9 border border-stone-300 dark:border-zinc-700 rounded-md px-2.5 text-sm bg-white dark:bg-zinc-950 text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-stone-900/15 focus:border-stone-900 dark:focus:ring-zinc-100/20 dark:focus:border-zinc-400"
                    />
                    <button
                      type="submit"
                      className="shrink-0 h-9 px-3.5 bg-stone-900 hover:bg-stone-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 rounded-md text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/25 dark:focus-visible:ring-zinc-100/30"
                    >
                      Apply
                    </button>
                  </form>

                  {showErrorNotice && (
                    <p
                      role="alert"
                      className="text-xs text-rose-600 dark:text-rose-400"
                    >
                      {couponFeedback.message}
                    </p>
                  )}
                </div>
              ))}

            {items.length > 0 && (
              <div className="space-y-1.5 pt-1 text-sm">
                <div className="flex items-center justify-between text-stone-600 dark:text-zinc-400">
                  <span>Subtotal</span>
                  <span className="font-medium text-stone-900 dark:text-zinc-100">
                    ${subtotal.toFixed(2)}
                  </span>
                </div>

                {discount > 0 && (
                  <div className="flex items-center justify-between text-emerald-700 dark:text-emerald-400">
                    <span>Discount ({coupon} — 10%)</span>
                    <span className="font-medium">
                      -${discount.toFixed(2)}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between pt-2.5 border-t border-stone-200 dark:border-zinc-800 text-base font-semibold text-stone-900 dark:text-zinc-100">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
