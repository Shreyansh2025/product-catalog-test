import { ProductImage } from "@/components/ProductImage";

export default function ProductCard({
  product,
  onAddToCart,
  onSelect,
  quantityInCart = 0,
}) {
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
    : "General";
  const ratingValue = Number(product.rating || 0).toFixed(1);
  const reviewCount = Array.isArray(product.reviews)
    ? product.reviews.length
    : 0;

  return (
    <article className="group h-full flex flex-col bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl border border-slate-200/90 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700/80 p-4 shadow-xs hover:shadow-md transition-all duration-200">
      <div className="relative h-48 bg-slate-50 dark:bg-white rounded-xl border border-slate-100 dark:border-slate-800 overflow-hidden">
        {showDiscount && (
          <span className="pointer-events-none absolute top-2.5 left-2.5 z-10 rounded-full bg-rose-600 text-white text-[11px] font-bold px-2 py-0.5 shadow-xs">
            -{discountPercent}%
          </span>
        )}

        {isOutOfStock ? (
          <span className="pointer-events-none absolute top-2.5 right-2.5 z-10 rounded-full bg-slate-900/90 text-white text-[11px] font-semibold px-2.5 py-0.5">
            Out of stock
          </span>
        ) : (
          isLowStock && (
            <span className="pointer-events-none absolute top-2.5 right-2.5 z-10 rounded-full bg-amber-100 text-amber-900 border border-amber-200 text-[11px] font-semibold px-2 py-0.5">
              Only {stock} left
            </span>
          )
        )}

        <button
          type="button"
          onClick={() => onSelect?.(product)}
          aria-label={`View details for ${product.title}`}
          className="relative w-full h-full p-4 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600"
        >
          <ProductImage
            src={product.thumbnail}
            alt={product.title}
            className={`max-h-full max-w-full object-contain transition-transform duration-200 group-hover:scale-105 ${
              isOutOfStock ? "opacity-60 grayscale-[35%]" : ""
            }`}
          />
        </button>
      </div>

      <div className="mt-3.5 flex items-center justify-between gap-2">
        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[11px] font-semibold capitalize truncate">
          {categoryLabel}
        </span>

        <div
          className="inline-flex items-center gap-1 text-xs text-slate-600 dark:text-slate-400 shrink-0"
          aria-label={
            reviewCount > 0
              ? `Rated ${ratingValue} out of 5 from ${reviewCount} reviews`
              : `Rated ${ratingValue} out of 5`
          }
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-3.5 h-3.5 text-amber-400 shrink-0"
            aria-hidden="true"
          >
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {ratingValue}
          </span>
          {reviewCount > 0 && (
            <span className="text-slate-400 dark:text-slate-500">
              ({reviewCount})
            </span>
          )}
        </div>
      </div>

      <h2 className="mt-2 font-heading text-sm sm:text-[15px] font-semibold leading-snug text-slate-900 dark:text-white min-h-[2.6rem]">
        <button
          type="button"
          onClick={() => onSelect?.(product)}
          className="text-left line-clamp-2 w-full cursor-pointer hover:text-blue-600 dark:hover:text-blue-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/35 dark:focus-visible:ring-blue-400/40 rounded"
        >
          {product.title}
        </button>
      </h2>

      <div className="mt-2.5 flex items-baseline gap-2">
        <span className="font-heading text-lg font-bold tracking-tight text-slate-900 dark:text-white">
          ${Number(product.price || 0).toFixed(2)}
        </span>
        {showDiscount && (
          <span className="text-xs text-slate-400 dark:text-slate-500 line-through">
            ${originalPrice.toFixed(2)}
          </span>
        )}
      </div>

      <div className="mt-auto pt-4">
        <button
          type="button"
          disabled={disabled}
          onClick={() => onAddToCart(product)}
          aria-label={
            isOutOfStock
              ? `${product.title} is out of stock`
              : isMaxReached
                ? `Maximum stock reached for ${product.title}`
                : `Add ${product.title} to cart`
          }
          className="w-full h-10 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white dark:bg-blue-500 dark:hover:bg-blue-400 dark:text-white disabled:bg-slate-200 disabled:text-slate-500 dark:disabled:bg-slate-800 dark:disabled:text-slate-500 text-sm font-semibold cursor-pointer disabled:cursor-not-allowed transition-colors shadow-xs disabled:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
        >
          {isOutOfStock
            ? "Out of stock"
            : isMaxReached
              ? `Max stock (${stock})`
              : quantityInCart > 0
                ? `Add to Cart (${quantityInCart})`
                : "Add to Cart"}
        </button>
      </div>
    </article>
  );
}
