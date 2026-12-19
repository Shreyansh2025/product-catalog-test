"use client";
import { useState, useEffect } from "react";

export function ProductModal({
  product,
  onClose,
  onAddToCart,
  onTagClick,
  quantityInCart = 0,
}) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isImageZoomed, setIsImageZoomed] = useState(false);

  const images =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : product.thumbnail
        ? [product.thumbnail]
        : [];
  const activeImage = images[activeImageIndex] || product.thumbnail || "";

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key !== "Escape") return;
      if (isImageZoomed) {
        setIsImageZoomed(false);
      } else {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isImageZoomed, onClose]);

  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const isMaxReached = quantityInCart >= product.stock;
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
      value: product.weight != null ? String(product.weight) : "",
    },
  ].filter((item) => Boolean(item.value));

  const tags = Array.isArray(product.tags) ? product.tags.filter(Boolean) : [];
  const reviews = Array.isArray(product.reviews) ? product.reviews : [];

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
          onClick={(e) => e.stopPropagation()}
          className="relative max-w-3xl w-full max-h-[90vh] overflow-y-auto overscroll-contain rounded-2xl bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 border border-stone-200 dark:border-zinc-800 shadow-xl"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="absolute top-3 right-3 z-10 w-8 h-8 flex items-center justify-center rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-600 dark:text-zinc-400 hover:bg-stone-100 dark:hover:bg-zinc-800 hover:text-stone-900 dark:hover:text-zinc-100 text-lg leading-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-zinc-900/20 dark:focus:ring-zinc-100/25"
          >
            ×
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-5 sm:p-6">
            <div>
              <button
                type="button"
                onClick={() => activeImage && setIsImageZoomed(true)}
                aria-label="View full-size image"
                className="aspect-square w-full rounded-xl bg-stone-50 dark:bg-white border border-stone-200 dark:border-zinc-800 p-4 flex items-center justify-center overflow-hidden cursor-zoom-in focus:outline-none focus:ring-2 focus:ring-zinc-900/20 dark:focus:ring-zinc-100/25"
              >
                {activeImage ? (
                  <img
                    src={activeImage}
                    alt={product.title}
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
                    className="w-10 h-10 text-stone-300 dark:text-zinc-400"
                    aria-hidden="true"
                  >
                    <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                    <circle cx="9" cy="9" r="2" />
                    <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                  </svg>
                )}
              </button>

              {activeImage && (
                <p className="mt-2 text-xs text-center text-stone-500 dark:text-zinc-400">
                  Click image to enlarge
                </p>
              )}

              {images.length > 1 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {images.map((src, index) => {
                    const isActive = index === activeImageIndex;
                    return (
                      <button
                        key={`${src}-${index}`}
                        type="button"
                        onClick={() => setActiveImageIndex(index)}
                        aria-label={`View image ${index + 1}`}
                        aria-pressed={isActive}
                        className={`w-14 h-14 rounded-lg bg-stone-50 dark:bg-white border p-1 overflow-hidden cursor-pointer focus:outline-none focus:ring-2 focus:ring-zinc-900/20 dark:focus:ring-zinc-100/25 ${
                          isActive
                            ? "border-zinc-900 dark:border-zinc-100 ring-1 ring-zinc-900 dark:ring-zinc-100"
                            : "border-stone-200 dark:border-zinc-800 hover:border-stone-400 dark:hover:border-zinc-600"
                        }`}
                      >
                        <img
                          src={src}
                          alt={`${product.title} view ${index + 1}`}
                          className="w-full h-full object-contain"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex flex-col">
              {(categoryLabel || product.brand) && (
                <p className="pr-8 text-xs text-stone-500 dark:text-zinc-400">
                  {categoryLabel && (
                    <span className="uppercase tracking-wide">
                      {categoryLabel}
                    </span>
                  )}
                  {categoryLabel && product.brand && " · "}
                  {product.brand && (
                    <span className="font-medium">{product.brand}</span>
                  )}
                </p>
              )}

              <h2
                id="product-modal-title"
                className="mt-1 pr-8 text-xl font-semibold text-stone-900 dark:text-zinc-100"
              >
                {product.title}
              </h2>

              <div className="mt-3 flex items-center justify-between gap-2 text-sm">
                {product.rating != null && (
                  <div className="flex items-center gap-1 text-stone-600 dark:text-zinc-400">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="w-4 h-4 text-amber-500 fill-amber-500 shrink-0"
                      aria-hidden="true"
                    >
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                    <span className="font-medium">
                      {Number(product.rating).toFixed(1)}
                    </span>
                  </div>
                )}

                <span
                  className={`text-xs font-medium ${
                    isOutOfStock
                      ? "text-rose-600 dark:text-rose-400"
                      : isLowStock
                        ? "text-amber-600 dark:text-amber-400"
                        : "text-emerald-600 dark:text-emerald-400"
                  }`}
                >
                  {isOutOfStock ? "Out of stock" : `${product.stock} in stock`}
                </span>
              </div>

              <div className="mt-3 flex items-center flex-wrap gap-2">
                <span className="text-2xl font-bold text-stone-900 dark:text-zinc-100">
                  ${Number(product.price || 0).toFixed(2)}
                </span>
                {showDiscount && (
                  <>
                    <span className="text-sm text-stone-400 dark:text-zinc-500 line-through">
                      ${originalPrice.toFixed(2)}
                    </span>
                    <span className="rounded-full bg-rose-600 text-white text-xs font-semibold px-2 py-0.5">
                      -{discountPercent}%
                    </span>
                  </>
                )}
              </div>

              {product.description && (
                <p className="mt-4 text-sm leading-relaxed text-stone-600 dark:text-zinc-300">
                  {product.description}
                </p>
              )}

              {tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => onTagClick?.(tag)}
                      className="px-2.5 py-0.5 rounded-full border border-stone-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-950 text-stone-600 dark:text-zinc-400 hover:bg-stone-100 dark:hover:bg-zinc-800 hover:text-stone-900 dark:hover:text-zinc-100 text-xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-zinc-900/20 dark:focus:ring-zinc-100/25"
                    >
                      #{tag}
                    </button>
                  ))}
                </div>
              )}

              {detailItems.length > 0 && (
                <dl className="mt-4 pt-4 border-t border-stone-200 dark:border-zinc-800 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs">
                  {detailItems.map((item) => (
                    <div key={item.label}>
                      <dt className="font-medium text-stone-500 dark:text-zinc-400">
                        {item.label}
                      </dt>
                      <dd className="mt-0.5 text-stone-900 dark:text-zinc-100">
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
                  className="w-full py-2.5 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 disabled:bg-stone-200 disabled:text-stone-500 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-500 text-sm font-medium cursor-pointer disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-zinc-900/20 dark:focus:ring-zinc-100/25 focus:ring-offset-1"
                >
                  {isOutOfStock
                    ? "Out of Stock"
                    : isMaxReached
                      ? "Max in Cart"
                      : quantityInCart > 0
                        ? `In Cart (${quantityInCart}) - Add More`
                        : "Add to Cart"}
                </button>
              </div>
            </div>
          </div>

          {reviews.length > 0 && (
            <div className="border-t border-stone-200 dark:border-zinc-800 px-5 sm:px-6 py-5">
              <h3 className="text-sm font-semibold text-stone-900 dark:text-zinc-100 mb-3">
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
                      className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-stone-50/70 dark:bg-zinc-950/60 p-3"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-stone-900 dark:text-zinc-100">
                          {review.reviewerName || "Customer"}
                        </span>
                        <div className="flex items-center gap-2 text-stone-500 dark:text-zinc-400">
                          <span className="inline-flex items-center gap-1 font-medium text-stone-700 dark:text-zinc-300">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 24 24"
                              fill="currentColor"
                              className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0"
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
                        <p className="mt-1.5 text-xs leading-relaxed text-stone-600 dark:text-zinc-300">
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
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/85 cursor-zoom-out"
          onClick={() => setIsImageZoomed(false)}
        >
          <button
            type="button"
            onClick={() => setIsImageZoomed(false)}
            aria-label="Close full-size image"
            className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center rounded-lg bg-zinc-900/90 text-white border border-zinc-700 hover:bg-zinc-800 text-lg leading-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-zinc-100/40"
          >
            ×
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl max-h-[85vh] rounded-xl bg-white p-3 overflow-hidden cursor-default"
          >
            <img
              src={activeImage}
              alt={product.title}
              className="max-w-full max-h-[80vh] object-contain"
            />
          </div>
        </div>
      )}
    </>
  );
}
