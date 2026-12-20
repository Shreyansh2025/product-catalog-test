import ProductCard from "@/components/ProductCard";
import { ProductCardSkeleton } from "@/components/ProductCardSkeleton";

export function ProductGrid({
  products,
  loading,
  error,
  onRetry,
  cartItems,
  onAddToCart,
  onSelectProduct,
  invalidPriceRange,
  searchQuery,
  selectedCategories,
  onSwapPrices,
  onClearPriceRange,
  onClearSearch,
  onClearFilters,
  isSidebarOpen,
}) {
  const gridColsClass = isSidebarOpen
    ? "grid-cols-1 min-[520px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    : "grid-cols-1 min-[520px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4";

  if (loading) {
    return (
      <div role="status" aria-live="polite" aria-label="Loading products">
        <span className="sr-only">Loading products...</span>
        <div className={`grid ${gridColsClass} gap-4`}>
          {Array.from({ length: 12 }).map((_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 p-6 max-w-md mx-auto my-8 text-center flex flex-col items-center gap-2.5"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-6 h-6 text-rose-600 dark:text-rose-400"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="12" x2="12" y1="8" y2="12" />
          <line x1="12" x2="12.01" y1="16" y2="16" />
        </svg>
        <h2 className="text-base font-semibold text-stone-900 dark:text-zinc-100">
          Unable to load products
        </h2>
        <p className="text-sm text-stone-600 dark:text-zinc-400">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-2 h-9 px-4 rounded-md bg-stone-900 hover:bg-stone-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/25 dark:focus-visible:ring-zinc-100/30"
        >
          Retry
        </button>
      </div>
    );
  }

  if (products.length === 0) {
    const trimmedSearch = typeof searchQuery === "string" ? searchQuery.trim() : "";
    const hasCategoryFilter =
      Array.isArray(selectedCategories) && selectedCategories.length > 0;

    let heading = "No products found";
    let description =
      "Try adjusting your search query, categories, or price range.";

    if (invalidPriceRange) {
      heading = "Invalid price range";
      description =
        "Your minimum price is greater than your maximum price. Swap them or clear the price range to see matching items.";
    } else if (trimmedSearch) {
      heading = `No matches for "${trimmedSearch}"`;
      description =
        "Search checks product titles only. Try a different title keyword or clear your active filters.";
    } else if (hasCategoryFilter) {
      heading = "No products in this category selection";
      description =
        "No items match the selected category and filter combination.";
    }

    return (
      <div className="rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 py-12 px-6 text-center flex flex-col items-center">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-6 h-6 text-stone-400 dark:text-zinc-500 mb-2.5"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>

        <h2 className="text-base font-semibold text-stone-900 dark:text-zinc-100">
          {heading}
        </h2>
        <p className="mt-1 text-sm text-stone-600 dark:text-zinc-400 max-w-md">
          {description}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {invalidPriceRange && onSwapPrices && (
            <button
              type="button"
              onClick={onSwapPrices}
              className="h-9 px-3.5 rounded-md bg-stone-900 hover:bg-stone-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/25 dark:focus-visible:ring-zinc-100/30"
            >
              Swap min &amp; max
            </button>
          )}
          {invalidPriceRange && onClearPriceRange && (
            <button
              type="button"
              onClick={onClearPriceRange}
              className="h-9 px-3.5 rounded-md border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-800 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/20 dark:focus-visible:ring-zinc-100/25"
            >
              Clear price range
            </button>
          )}
          {!invalidPriceRange && trimmedSearch && onClearSearch && (
            <button
              type="button"
              onClick={onClearSearch}
              className="h-9 px-3.5 rounded-md bg-stone-900 hover:bg-stone-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/25 dark:focus-visible:ring-zinc-100/30"
            >
              Clear search
            </button>
          )}
          <button
            type="button"
            onClick={onClearFilters}
            className={`h-9 px-3.5 rounded-md text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/20 dark:focus-visible:ring-zinc-100/25 ${
              invalidPriceRange || trimmedSearch
                ? "border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-800 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800"
                : "bg-stone-900 hover:bg-stone-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950"
            }`}
          >
            Reset all filters
          </button>
        </div>
      </div>
    );
  }

  const cartQuantityById = new Map(
    cartItems.map((item) => [item.id, item.quantity])
  );

  return (
    <div className={`grid ${gridColsClass} gap-4`}>
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onAddToCart={onAddToCart}
          onSelect={onSelectProduct}
          quantityInCart={cartQuantityById.get(product.id) || 0}
        />
      ))}
    </div>
  );
}
