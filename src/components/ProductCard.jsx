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
    <article className="group h-full flex flex-col bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 rounded-lg border border-stone-200 dark:border-zinc-800 hover:border-stone-300 dark:hover:border-zinc-700 p-3.5 transition-colors">
      <div className="relative h-48 bg-stone-100/80 dark:bg-white rounded-md overflow-hidden">
        {showDiscount && (
          <span className="pointer-events-none absolute top-2 left-2 z-10 rounded bg-stone-900/85 text-white text-[11px] font-medium px-1.5 py-0.5">
            -{discountPercent}%
          </span>
        )}

        {isOutOfStock ? (
          <span className="pointer-events-none absolute top-2 right-2 z-10 rounded bg-stone-900/85 text-white text-[11px] font-medium px-1.5 py-0.5">
            Out of stock
          </span>
        ) : (
          isLowStock && (
            <span className="pointer-events-none absolute top-2 right-2 z-10 rounded bg-amber-50 text-amber-800 border border-amber-200/80 text-[11px] font-medium px-1.5 py-0.5">
              Only {stock} left
            </span>
          )
        )}

        <button
          type="button"
          onClick={() => onSelect?.(product)}
          aria-label={`View details for ${product.title}`}
          className="relative w-full h-full p-4 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-stone-900/30"
        >
          <ProductImage
            src={product.thumbnail}
            alt={product.title}
            className={`max-h-full max-w-full object-contain transition-transform duration-200 group-hover:scale-[1.03] ${
              isOutOfStock ? "opacity-55 grayscale-[35%]" : ""
            }`}
          />
        </button>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 text-xs text-stone-500 dark:text-zinc-400">
        <span className="capitalize truncate">{categoryLabel}</span>

        <div
          className="inline-flex items-center gap-1 shrink-0"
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
            className="w-3.5 h-3.5 text-amber-500 shrink-0"
            aria-hidden="true"
          >
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
          <span className="font-medium text-stone-700 dark:text-zinc-300">
            {ratingValue}
          </span>
          {reviewCount > 0 && (
            <span className="text-stone-400 dark:text-zinc-500">
              ({reviewCount})
            </span>
          )}
        </div>
      </div>

      <h2 className="mt-1.5 text-sm font-medium leading-snug text-stone-900 dark:text-zinc-100 min-h-[2.5rem]">
        <button
          type="button"
          onClick={() => onSelect?.(product)}
          className="text-left line-clamp-2 w-full cursor-pointer hover:underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/20 dark:focus-visible:ring-zinc-100/25 rounded"
        >
          {product.title}
        </button>
      </h2>

      <div className="mt-2 flex items-baseline gap-2">
        <span className="text-base font-semibold text-stone-900 dark:text-zinc-100">
          ${Number(product.price || 0).toFixed(2)}
        </span>
        {showDiscount && (
          <span className="text-xs text-stone-400 dark:text-zinc-500 line-through">
            ${originalPrice.toFixed(2)}
          </span>
        )}
      </div>

      <div className="mt-auto pt-3.5">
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
          className="w-full h-9 px-3 rounded-md bg-stone-900 hover:bg-stone-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 disabled:bg-stone-200 disabled:text-stone-500 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-500 text-sm font-medium cursor-pointer disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/25 focus-visible:ring-offset-1 dark:focus-visible:ring-zinc-100/30 dark:focus-visible:ring-offset-zinc-900"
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
