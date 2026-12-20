"use client";
import { useState, useRef } from "react";
import { ProductImage } from "@/components/ProductImage";
import { useDialogFocus } from "@/hooks/useDialogFocus";

export function ProductModal({
  product,
  onClose,
  onAddToCart,
  quantityInCart = 0,
}) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isImageZoomed, setIsImageZoomed] = useState(false);

  const modalRef = useRef(null);
  const closeButtonRef = useRef(null);
  const zoomModalRef = useRef(null);
  const zoomCloseButtonRef = useRef(null);

  useDialogFocus({
    isOpen: true,
    isActive: !isImageZoomed,
    onClose,
    containerRef: modalRef,
    initialFocusRef: closeButtonRef,
  });

  useDialogFocus({
    isOpen: isImageZoomed,
    isActive: isImageZoomed,
    onClose: () => setIsImageZoomed(false),
    containerRef: zoomModalRef,
    initialFocusRef: zoomCloseButtonRef,
  });

  const images =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : product.thumbnail
        ? [product.thumbnail]
        : [];
  const activeImage = images[activeImageIndex] || product.thumbnail || "";

  const stock = Number(product.stock ?? 0);
  const isOutOfStock = stock <= 0;
  const isLowStock = stock > 0 && stock <= 5;
  const isMaxReached = !isOutOfStock && quantityInCart >= stock;
  const disabled = isOutOfStock || isMaxReached;

  const discountPercent = Math.round(product.discountPercentage || 0);
  const showDiscount = discountPercent >= 5 && discountPercent < 100;
  const originalPrice = showDiscount
    ? product.price / (1 - product.discountPercentage / 100)
    : null;

  const categoryLabel = product.category
    ? product.category.replaceAll("-", " ")
    : "";

  const dimensionsLabel =
    product.dimensions &&
    product.dimensions.width != null &&
    product.dimensions.height != null &&
    product.dimensions.depth != null
      ? `${product.dimensions.width} × ${product.dimensions.height} × ${product.dimensions.depth}`
      : "";

  const detailItems = [
    { label: "Brand", value: product.brand },
    { label: "SKU", value: product.sku },
    { label: "Shipping", value: product.shippingInformation },
    { label: "Warranty", value: product.warrantyInformation },
    { label: "Returns", value: product.returnPolicy },
    { label: "Dimensions", value: dimensionsLabel },
    {
      label: "Weight",
      value: product.weight != null ? `${product.weight}` : "",
    },
  ].filter((item) => Boolean(item.value));

  const tags = Array.isArray(product.tags) ? product.tags.filter(Boolean) : [];
  const reviews = Array.isArray(product.reviews) ? product.reviews : [];

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-xs"
        onClick={onClose}
      >
        <div
          ref={modalRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
          onClick={(e) => e.stopPropagation()}
          className="relative max-w-3xl w-full max-h-[90vh] overflow-y-auto overscroll-contain rounded-2xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 shadow-2xl focus:outline-none"
        >
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="absolute top-3.5 right-3.5 z-10 w-9 h-9 flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4 h-4"
              aria-hidden="true"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-5 sm:p-6">
            <div>
              <button
                type="button"
                onClick={() => activeImage && setIsImageZoomed(true)}
                aria-label={`View full-size image of ${product.title}`}
                className="relative aspect-square w-full rounded-xl bg-slate-50 dark:bg-white border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-center overflow-hidden cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40"
              >
                <ProductImage
                  src={activeImage}
                  alt={product.title}
                  loading="eager"
                />
              </button>

              {activeImage && (
                <p className="mt-2 text-xs text-center text-slate-500 dark:text-slate-400">
                  Click image to inspect full size
                </p>
              )}

              {images.length > 1 && (
                <div
                  className="flex flex-wrap gap-2 mt-3"
                  role="group"
                  aria-label="Product gallery thumbnails"
                >
                  {images.map((src, index) => {
                    const isActive = index === activeImageIndex;
                    return (
                      <button
                        key={`${src}-${index}`}
                        type="button"
                        onClick={() => setActiveImageIndex(index)}
                        aria-label={`View image ${index + 1} of ${images.length}`}
                        aria-pressed={isActive}
                        className={`relative w-14 h-14 rounded-lg bg-slate-50 dark:bg-white border p-1 overflow-hidden cursor-pointer transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 ${
                          isActive
                            ? "border-blue-600 ring-2 ring-blue-600/25"
                            : "border-slate-200 dark:border-slate-700 hover:border-slate-400"
                        }`}
                      >
                        <ProductImage
                          src={src}
                          alt={`${product.title} thumbnail ${index + 1}`}
                          fallbackIconClassName="w-5 h-5 text-slate-300"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex flex-col">
              {(categoryLabel || product.brand) && (
                <div className="pr-10 flex flex-wrap items-center gap-1.5 text-xs">
                  {categoryLabel && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-semibold capitalize">
                      {categoryLabel}
                    </span>
                  )}
                  {product.brand && (
                    <span className="text-slate-500 dark:text-slate-400 font-medium">
                      {product.brand}
                    </span>
                  )}
                </div>
              )}

              <h2
                id="product-modal-title"
                className="mt-2 pr-10 font-heading text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-tight"
              >
                {product.title}
              </h2>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                {product.rating != null && (
                  <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="w-4 h-4 text-amber-400 shrink-0"
                      aria-hidden="true"
                    >
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {Number(product.rating).toFixed(1)}
                    </span>
                    {reviews.length > 0 && (
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        ({reviews.length}{" "}
                        {reviews.length === 1 ? "review" : "reviews"})
                      </span>
                    )}
                  </div>
                )}

                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                    isOutOfStock
                      ? "bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300"
                      : isLowStock
                        ? "bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300"
                        : "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300"
                  }`}
                >
                  {isOutOfStock
                    ? "Out of stock"
                    : isLowStock
                      ? `Low stock · ${stock} left`
                      : `${stock} in stock`}
                </span>
              </div>

              <div className="mt-4 flex items-center flex-wrap gap-2.5">
                <span className="font-heading text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                  ${Number(product.price || 0).toFixed(2)}
                </span>
                {showDiscount && (
                  <>
                    <span className="text-sm text-slate-400 dark:text-slate-500 line-through">
                      ${originalPrice.toFixed(2)}
                    </span>
                    <span className="rounded-full bg-rose-600 text-white text-xs font-bold px-2.5 py-0.5">
                      -{discountPercent}%
                    </span>
                  </>
                )}
              </div>

              {product.description && (
                <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {product.description}
                </p>
              )}

              {tags.length > 0 && (
                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-0.5 rounded-full border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 text-xs font-medium"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {detailItems.length > 0 && (
                <dl className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
                  {detailItems.map((item) => (
                    <div key={item.label}>
                      <dt className="font-semibold text-slate-500 dark:text-slate-400">
                        {item.label}
                      </dt>
                      <dd className="mt-0.5 text-slate-900 dark:text-slate-100">
                        {item.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}

              <div className="mt-auto pt-5">
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onAddToCart(product)}
                  className="w-full h-11 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white dark:bg-blue-500 dark:hover:bg-blue-400 disabled:bg-slate-200 disabled:text-slate-500 dark:disabled:bg-slate-800 dark:disabled:text-slate-500 text-sm font-semibold cursor-pointer disabled:cursor-not-allowed transition-colors shadow-xs disabled:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
                >
                  {isOutOfStock
                    ? "Out of Stock"
                    : isMaxReached
                      ? `Max in Cart (${stock})`
                      : quantityInCart > 0
                        ? `In Cart (${quantityInCart}) — Add Another`
                        : "Add to Cart"}
                </button>
              </div>
            </div>
          </div>

          {reviews.length > 0 && (
            <div className="border-t border-slate-200 dark:border-slate-800 px-5 sm:px-6 py-5">
              <h3 className="font-heading text-sm font-semibold text-slate-900 dark:text-white mb-3">
                Customer Reviews ({reviews.length})
              </h3>

              <div className="space-y-3">
                {reviews.map((review, index) => {
                  const formattedDate =
                    review.date && !Number.isNaN(Date.parse(review.date))
                      ? new Date(review.date).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })
                      : "";

                  return (
                    <div
                      key={`${review.reviewerName || "review"}-${index}`}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {review.reviewerName || "Customer"}
                        </span>
                        <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                          <span className="inline-flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-200">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 24 24"
                              fill="currentColor"
                              className="w-3.5 h-3.5 text-amber-400 shrink-0"
                              aria-hidden="true"
                            >
                              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                            </svg>
                            {Number(review.rating || 0).toFixed(1)}
                          </span>
                          {formattedDate && <span>{formattedDate}</span>}
                        </div>
                      </div>
                      {review.comment && (
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {review.comment}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {isImageZoomed && activeImage && (
        <div
          ref={zoomModalRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label={`Full-size preview of ${product.title}`}
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/85 cursor-zoom-out focus:outline-none"
          onClick={() => setIsImageZoomed(false)}
        >
          <button
            ref={zoomCloseButtonRef}
            type="button"
            onClick={() => setIsImageZoomed(false)}
            aria-label="Close full-size image"
            className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center rounded-xl bg-slate-900/90 text-white border border-slate-700 hover:bg-slate-800 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-5 h-5"
              aria-hidden="true"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl max-h-[85vh] rounded-2xl bg-white p-4 overflow-hidden cursor-default shadow-2xl"
          >
            <ProductImage
              src={activeImage}
              alt={product.title}
              loading="eager"
              className="max-w-full max-h-[78vh] object-contain"
            />
          </div>
        </div>
      )}
    </>
  );
}
