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
        <div className={`grid ${gridColsClass} gap-4 sm:gap-5`}>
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
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 p-8 max-w-md mx-auto my-8 text-center flex flex-col items-center gap-3 shadow-xs"
      >
        <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-6 h-6"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" x2="12" y1="8" y2="12" />
            <line x1="12" x2="12.01" y1="16" y2="16" />
          </svg>
        </div>
        <h2 className="font-heading text-lg font-semibold text-slate-900 dark:text-white">
          Unable to load products
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-2 h-10 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400 text-white text-sm font-semibold cursor-pointer transition-colors shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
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
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 py-14 px-6 text-center flex flex-col items-center shadow-xs">
        <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 flex items-center justify-center mb-3">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-6 h-6"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
        </div>

        <h2 className="font-heading text-lg font-semibold text-slate-900 dark:text-white">
          {heading}
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-md">
          {description}
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          {invalidPriceRange && onSwapPrices && (
            <button
              type="button"
              onClick={onSwapPrices}
              className="h-10 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400 text-white text-sm font-semibold cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40"
            >
              Swap min &amp; max
            </button>
          )}
          {invalidPriceRange && onClearPriceRange && (
            <button
              type="button"
              onClick={onClearPriceRange}
              className="h-10 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/35"
            >
              Clear price range
            </button>
          )}
          {!invalidPriceRange && trimmedSearch && onClearSearch && (
            <button
              type="button"
              onClick={onClearSearch}
              className="h-10 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400 text-white text-sm font-semibold cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40"
            >
              Clear search
            </button>
          )}
          <button
            type="button"
            onClick={onClearFilters}
            className={`h-10 px-4 rounded-xl text-sm font-semibold cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/35 ${
              invalidPriceRange || trimmedSearch
                ? "border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                : "bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400 text-white"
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
    <div className={`grid ${gridColsClass} gap-4 sm:gap-5`}>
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
