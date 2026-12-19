export default function ProductCard({
  product,
  onAddToCart,
  onSelect,
  quantityInCart = 0,
}) {
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const isMaxReached = quantityInCart >= product.stock;
  const disabled = isOutOfStock || isMaxReached;

  const discountPercent = Math.round(product.discountPercentage || 0);
  const showDiscount = discountPercent >= 5 && discountPercent < 100;
  const originalPrice = showDiscount
    ? product.price / (1 - product.discountPercentage / 100)
    : null;

  return (
    <div
      onClick={() => onSelect?.(product)}
      className="group flex flex-col bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 rounded-xl border border-stone-200/90 dark:border-zinc-800 hover:border-stone-300 dark:hover:border-zinc-700 p-4 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
    >
      <div className="relative h-48 bg-stone-50 dark:bg-white rounded-lg p-3 flex items-center justify-center overflow-hidden">
        {showDiscount && (
          <span className="absolute top-2 left-2 z-10 rounded-full bg-rose-600 text-white text-xs font-semibold px-2 py-0.5">
            -{discountPercent}%
          </span>
        )}

        {isOutOfStock ? (
          <span className="absolute top-2 right-2 z-10 rounded-full bg-zinc-900/85 text-white text-xs font-medium px-2 py-0.5">
            Out of stock
          </span>
        ) : (
          isLowStock && (
            <span className="absolute top-2 right-2 z-10 rounded-full bg-amber-100 text-amber-900 border border-amber-200 text-xs font-medium px-2 py-0.5">
              Only {product.stock} left
            </span>
          )
        )}

        <img
          src={product.thumbnail}
          alt={product.title}
          loading="lazy"
          className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-200"
        />
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 text-xs text-stone-500 dark:text-zinc-400">
        <span className="uppercase tracking-wide truncate">
          {product.category.replaceAll("-", " ")}
        </span>
        {product.brand && (
          <span className="font-medium truncate">
            {product.brand}
          </span>
        )}
      </div>

      <h2 className="mt-1 text-sm font-semibold leading-5 text-stone-900 dark:text-zinc-100 min-h-[2.5rem]">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect?.(product);
          }}
          className="text-left line-clamp-2 w-full cursor-pointer hover:underline focus:outline-none focus:ring-2 focus:ring-zinc-900/20 dark:focus:ring-zinc-100/25 rounded"
        >
          {product.title}
        </button>
      </h2>

      <div className="mt-2 flex items-center justify-between gap-2 text-sm">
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
            {Number(product.rating || 0).toFixed(1)}
          </span>
        </div>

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

      <div className="mt-2 flex items-baseline gap-2">
        <span className="text-lg font-bold text-stone-900 dark:text-zinc-100">
          ${Number(product.price || 0).toFixed(2)}
        </span>
        {showDiscount && (
          <span className="text-xs text-stone-400 dark:text-zinc-500 line-through">
            ${originalPrice.toFixed(2)}
          </span>
        )}
      </div>

      {product.shippingInformation && (
        <p className="mt-1 text-xs text-stone-500 dark:text-zinc-400 truncate">
          {product.shippingInformation}
        </p>
      )}

      <div className="mt-auto pt-4">
        <button
          type="button"
          disabled={disabled}
          onClick={(e) => {
            e.stopPropagation();
            onAddToCart(product);
          }}
          className="w-full py-2 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 disabled:bg-stone-200 disabled:text-stone-500 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-500 text-sm font-medium cursor-pointer disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-zinc-900/20 dark:focus:ring-zinc-100/25 focus:ring-offset-1"
        >
          {isOutOfStock
            ? "Out of stock"
            : isMaxReached
              ? "Max stock reached"
              : quantityInCart > 0
                ? `Add to Cart (${quantityInCart})`
                : "Add to Cart"}
        </button>
      </div>
    </div>
  );
}
