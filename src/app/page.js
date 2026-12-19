"use client";
import { useState, useMemo, useEffect, Suspense } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import { ProductCardSkeleton } from "@/components/ProductCardSkeleton";
import { SearchBar } from "@/components/SearchBar";
import { FilterPanel } from "@/components/FilterPanel";
import { useProducts } from "@/hooks/useProducts";
import { useDebounce } from "@/hooks/useDebounce";
import { filterProducts } from "@/utils/filterProducts";
import { useCart } from "@/hooks/useCart";
import { CartDrawer } from "@/components/CartDrawer";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Pagination } from "@/components/Pagination";
import { ProductModal } from "@/components/ProductModal";

const VALID_SORTS = ["price-asc", "price-desc", "rating-desc","fastest"];
const SORT_LABELS = {
  "price-asc": "Price: Low to High",
  "price-desc": "Price: High to Low",
  "rating-desc": "Rating: High to Low",
  "fastest": "Fastest Delivery",
};
const ITEMS_PER_PAGE = 12;

function parsePriceParam(value) {
  if (!value || value.trim() === "") return "";
  const num = Number(value);
  return !Number.isNaN(num) && num >= 0 ? value.trim() : "";
}

function parsePageParam(value) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 1 ? parsed : 1;
}

function CatalogContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(() => searchParams.get("q") || "");
  const debouncedSearch = useDebounce(search, 300);

  const [selectedCategories, setSelectedCategories] = useState(() => {
    const param = searchParams.get("categories");
    return param ? param.split(",").filter(Boolean) : [];
  });

  const [minPrice, setMinPrice] = useState(() =>
    parsePriceParam(searchParams.get("min"))
  );
  const [maxPrice, setMaxPrice] = useState(() =>
    parsePriceParam(searchParams.get("max"))
  );
  const debouncedMinPrice = useDebounce(minPrice, 300);
  const debouncedMaxPrice = useDebounce(maxPrice, 300);
  const [sortBy, setSortBy] = useState(() => {
    const param = searchParams.get("sort");
    return VALID_SORTS.includes(param) ? param : "";
  });

  const initialPage = parsePageParam(searchParams.get("page"));
  const [currentPage, setCurrentPage] = useState(initialPage);

  const { products, categories, loading, error, retry } = useProducts();
  const cart = useCart();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!isFilterOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(e) {
      if (e.key === "Escape") setIsFilterOpen(false);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isFilterOpen]);

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      setToast(null);
    }, 2500);

    return () => clearTimeout(timer);
  }, [toast]);

  const filteredProducts = useMemo(
    () =>
      filterProducts(products, {
        search: debouncedSearch,
        selectedCategories,
        minPrice: debouncedMinPrice,
        maxPrice: debouncedMaxPrice,
        sortBy,
      }),
    [
      products,
      debouncedSearch,
      selectedCategories,
      debouncedMinPrice,
      debouncedMaxPrice,
      sortBy,
    ]
  );

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / ITEMS_PER_PAGE)
  );
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedProducts = filteredProducts.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );
  // Preserve URL page while loading
  const pageForUrl = loading ? currentPage : safePage;

  useEffect(() => {
    const params = new URLSearchParams();

    if (debouncedSearch.trim()) params.set("q", debouncedSearch.trim());
    if (selectedCategories.length > 0) {
      params.set("categories", selectedCategories.join(","));
    }
    if (String(debouncedMinPrice).trim() !== "") {
      params.set("min", String(debouncedMinPrice).trim());
    }
    if (String(debouncedMaxPrice).trim() !== "") {
      params.set("max", String(debouncedMaxPrice).trim());
    }
    if (sortBy) params.set("sort", sortBy);
    if (pageForUrl > 1) params.set("page", String(pageForUrl));

    const queryString = params.toString();
    if (queryString === searchParams.toString()) return;

    router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
      scroll: false,
    });
  }, [
    debouncedSearch,
    selectedCategories,
    debouncedMinPrice,
    debouncedMaxPrice,
    sortBy,
    pageForUrl,
    router,
    pathname,
    searchParams,
  ]);

  function handleSearchChange(value) {
    setSearch(value);
    setCurrentPage(1);
  }

  function handleToggleCategory(cat) {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
    setCurrentPage(1);
  }

  function handleMinPriceChange(value) {
    setMinPrice(value);
    setCurrentPage(1);
  }

  function handleMaxPriceChange(value) {
    setMaxPrice(value);
    setCurrentPage(1);
  }

  function handleSortChange(value) {
    setSortBy(value);
    setCurrentPage(1);
  }

  function handleClearFilters() {
    setSearch("");
    setSelectedCategories([]);
    setMinPrice("");
    setMaxPrice("");
    setSortBy("");
    setCurrentPage(1);
  }

  function handlePageChange(page) {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleAddToCart(product) {
    cart.addItem(product);
    setToast({ id: Date.now(), title: product.title });
  }

  const activeFilterCount =
    selectedCategories.length +
    (minPrice !== "" ? 1 : 0) +
    (maxPrice !== "" ? 1 : 0) +
    (sortBy ? 1 : 0);

  const activeChips = [];
  if (search.trim()) {
    activeChips.push({
      key: "search",
      label: `Search: "${search.trim()}"`,
      onRemove: () => handleSearchChange(""),
    });
  }
  selectedCategories.forEach((cat) => {
    activeChips.push({
      key: `cat-${cat}`,
      label: cat.replaceAll("-", " "),
      capitalize: true,
      onRemove: () => handleToggleCategory(cat),
    });
  });
  if (String(minPrice).trim() !== "") {
    activeChips.push({
      key: "min",
      label: `Min: $${String(minPrice).trim()}`,
      onRemove: () => handleMinPriceChange(""),
    });
  }
  if (String(maxPrice).trim() !== "") {
    activeChips.push({
      key: "max",
      label: `Max: $${String(maxPrice).trim()}`,
      onRemove: () => handleMaxPriceChange(""),
    });
  }
  if (sortBy && SORT_LABELS[sortBy]) {
    activeChips.push({
      key: "sort",
      label: `Sort: ${SORT_LABELS[sortBy]}`,
      onRemove: () => handleSortChange(""),
    });
  }

  const productCountLabel =
    filteredProducts.length === 1
      ? "1 product"
      : `${filteredProducts.length} products`;

  const resultsText =
    filteredProducts.length === 0
      ? "Showing 0 products"
      : `Showing ${startIndex + 1}-${startIndex + paginatedProducts.length} of ${productCountLabel}`;

  return (
    <>
      <header className="sticky top-0 z-30 w-full bg-stone-100/90 dark:bg-zinc-950/90 backdrop-blur-md border-b border-stone-200 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap md:flex-nowrap items-center justify-between gap-3 md:gap-6">
          <h1 className="text-lg sm:text-2xl font-bold tracking-tight text-stone-900 dark:text-zinc-100 shrink-0">
            Product Catalog
          </h1>

          <div className="order-3 md:order-2 w-full md:flex-1 md:max-w-lg">
            <SearchBar value={search} onChange={handleSearchChange} />
          </div>

          <div className="order-2 md:order-3 flex items-center gap-2 shrink-0">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="inline-flex items-center gap-2 px-3 py-2 rounded border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 text-sm font-medium cursor-pointer focus:outline-none focus:ring-2 focus:ring-zinc-900/20 focus:border-zinc-900 dark:focus:ring-zinc-100/25 dark:focus:border-zinc-400"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4 shrink-0"
                aria-hidden="true"
              >
                <circle cx="8" cy="21" r="1" />
                <circle cx="19" cy="21" r="1" />
                <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
              </svg>
              <span>Cart</span>
              <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 text-xs font-semibold">
                {cart.itemCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 flex-1">
        {loading ? (
          <div role="status" aria-label="Loading products">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <ProductCardSkeleton key={index} />
              ))}
            </div>
          </div>
        ) : error ? (
          <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 p-6 max-w-md mx-auto my-8 text-center flex flex-col items-center gap-3 shadow-sm">
            <p className="text-sm font-medium text-rose-600 dark:text-rose-400">
              Error: {error}
            </p>
            <button
              type="button"
              onClick={retry}
              className="px-4 py-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 text-sm font-medium cursor-pointer focus:outline-none focus:ring-2 focus:ring-zinc-900/20 focus:border-zinc-900 dark:focus:ring-zinc-100/25 dark:focus:border-zinc-400"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="flex flex-col md:flex-row gap-6">
            {isSidebarOpen && (
              <aside
                aria-label="Product filters"
                className="hidden md:block md:w-60 lg:w-64 shrink-0 sticky top-24 self-start max-h-[calc(100vh-7rem)] overflow-y-auto"
              >
                <FilterPanel
                  categories={categories}
                  selectedCategories={selectedCategories}
                  onToggleCategory={handleToggleCategory}
                  minPrice={minPrice}
                  maxPrice={maxPrice}
                  onMinPriceChange={handleMinPriceChange}
                  onMaxPriceChange={handleMaxPriceChange}
                  sortBy={sortBy}
                  onSortChange={handleSortChange}
                  onClearFilters={handleClearFilters}
                />
              </aside>
            )}

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsFilterOpen(true)}
                    className="md:hidden inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 text-sm font-medium cursor-pointer focus:outline-none focus:ring-2 focus:ring-zinc-900/20 focus:border-zinc-900 dark:focus:ring-zinc-100/25 dark:focus:border-zinc-400"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-4 h-4 shrink-0"
                      aria-hidden="true"
                    >
                      <line x1="21" x2="14" y1="4" y2="4" />
                      <line x1="10" x2="3" y1="4" y2="4" />
                      <line x1="21" x2="12" y1="12" y2="12" />
                      <line x1="8" x2="3" y1="12" y2="12" />
                      <line x1="21" x2="16" y1="20" y2="20" />
                      <line x1="12" x2="3" y1="20" y2="20" />
                      <line x1="14" x2="14" y1="2" y2="6" />
                      <line x1="8" x2="8" y1="10" y2="14" />
                      <line x1="16" x2="16" y1="18" y2="22" />
                    </svg>
                    <span>Filters</span>
                    {activeFilterCount > 0 && (
                      <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 text-xs font-semibold">
                        {activeFilterCount}
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsSidebarOpen((prev) => !prev)}
                    aria-expanded={isSidebarOpen}
                    className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 text-sm font-medium cursor-pointer focus:outline-none focus:ring-2 focus:ring-zinc-900/20 focus:border-zinc-900 dark:focus:ring-zinc-100/25 dark:focus:border-zinc-400"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-4 h-4 shrink-0"
                      aria-hidden="true"
                    >
                      <rect width="18" height="18" x="3" y="3" rx="2" />
                      <path d="M9 3v18" />
                    </svg>
                    <span>{isSidebarOpen ? "Hide filters" : "Show filters"}</span>
                    {!isSidebarOpen && activeFilterCount > 0 && (
                      <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 text-xs font-semibold">
                        {activeFilterCount}
                      </span>
                    )}
                  </button>
                </div>

                <p className="text-sm text-stone-600 dark:text-zinc-400">
                  {resultsText}
                </p>
              </div>

              {activeChips.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  {activeChips.map((chip) => (
                    <button
                      key={chip.key}
                      type="button"
                      onClick={chip.onRemove}
                      aria-label={`Remove filter ${chip.label}`}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-700 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800 text-xs font-medium cursor-pointer focus:outline-none focus:ring-2 focus:ring-zinc-900/20 dark:focus:ring-zinc-100/25"
                    >
                      <span className={chip.capitalize ? "capitalize" : undefined}>
                        {chip.label}
                      </span>
                      <span
                        aria-hidden="true"
                        className="text-stone-400 dark:text-zinc-500"
                      >
                        ×
                      </span>
                    </button>
                  ))}

                  {activeChips.length > 1 && (
                    <button
                      type="button"
                      onClick={handleClearFilters}
                      className="text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline px-1.5 py-1 cursor-pointer focus:outline-none focus:ring-2 focus:ring-zinc-900/20 dark:focus:ring-zinc-100/25 rounded"
                    >
                      Clear all
                    </button>
                  )}
                </div>
              )}

              {filteredProducts.length === 0 ? (
                <div className="rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 py-12 px-6 text-center shadow-sm">
                  <p className="text-stone-900 dark:text-zinc-100 font-medium mb-1">
                    No products found.
                  </p>
                  <p className="text-sm text-stone-600 dark:text-zinc-400 mb-4">
                    Try adjusting your search or filters.
                  </p>
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="px-4 py-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 text-sm font-medium cursor-pointer focus:outline-none focus:ring-2 focus:ring-zinc-900/20 focus:border-zinc-900 dark:focus:ring-zinc-100/25 dark:focus:border-zinc-400"
                  >
                    Clear filters
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {paginatedProducts.map((product) => {
                      const inCart = cart.items.find(
                        (item) => item.id === product.id
                      );
                      return (
                        <ProductCard
                          key={product.id}
                          product={product}
                          onAddToCart={handleAddToCart}
                          onSelect={setSelectedProduct}
                          quantityInCart={inCart ? inCart.quantity : 0}
                        />
                      );
                    })}
                  </div>

                  <Pagination
                    currentPage={safePage}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                  />
                </>
              )}
            </div>
          </div>
        )}
      </main>

      {isFilterOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 flex bg-black/50"
          onClick={() => setIsFilterOpen(false)}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Filters"
            onClick={(e) => e.stopPropagation()}
            className="w-[88vw] max-w-sm h-full bg-white dark:bg-zinc-900 flex flex-col shadow-xl border-r border-stone-200 dark:border-zinc-800"
          >
            <div className="flex items-center justify-between px-4 py-3.5 bg-white dark:bg-zinc-900 border-b border-stone-200 dark:border-zinc-800">
              <h2 className="text-base font-semibold text-stone-900 dark:text-zinc-100">
                Filters
              </h2>
              <button
                type="button"
                onClick={() => setIsFilterOpen(false)}
                className="px-2.5 py-1 text-sm border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 rounded-lg hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer focus:outline-none focus:ring-2 focus:ring-zinc-900/20 focus:border-zinc-900 dark:focus:ring-zinc-100/25 dark:focus:border-zinc-400"
              >
                Close
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain p-4">
              <FilterPanel
                inDrawer
                categories={categories}
                selectedCategories={selectedCategories}
                onToggleCategory={handleToggleCategory}
                minPrice={minPrice}
                maxPrice={maxPrice}
                onMinPriceChange={handleMinPriceChange}
                onMaxPriceChange={handleMaxPriceChange}
                sortBy={sortBy}
                onSortChange={handleSortChange}
                onClearFilters={handleClearFilters}
              />
            </div>

            <div className="bg-white dark:bg-zinc-900 border-t border-stone-200 dark:border-zinc-800 p-4">
              <button
                type="button"
                onClick={() => setIsFilterOpen(false)}
                className="w-full py-2.5 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 text-sm font-medium cursor-pointer focus:outline-none focus:ring-2 focus:ring-zinc-900/20 dark:focus:ring-zinc-100/25"
              >
                Show {productCountLabel}
              </button>
            </div>
          </aside>
        </div>
      )}

      {selectedProduct && (
        <ProductModal
          key={selectedProduct.id}
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
          onTagClick={(tag) => {
            handleSearchChange(tag);
            setSelectedProduct(null);
          }}
          quantityInCart={
            cart.items.find((item) => item.id === selectedProduct.id)
              ?.quantity || 0
          }
        />
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-70 max-w-sm flex items-center gap-3 rounded-xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 px-4 py-3 shadow-lg"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0"
            aria-hidden="true"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
          <p className="text-sm truncate">
            Added <span className="font-medium">{toast.title}</span>
          </p>
          <button
            type="button"
            onClick={() => {
              setToast(null);
              setSelectedProduct(null);
              setIsCartOpen(true);
            }}
            className="shrink-0 text-xs font-semibold text-stone-900 dark:text-zinc-100 underline underline-offset-2 hover:opacity-80 cursor-pointer focus:outline-none focus:ring-2 focus:ring-zinc-900/20 dark:focus:ring-zinc-100/25 rounded"
          >
            View Cart
          </button>
        </div>
      )}

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart.items}
        coupon={cart.coupon}
        couponMessage={cart.couponMessage}
        subtotal={cart.subtotal}
        discount={cart.discount}
        total={cart.total}
        onUpdateQuantity={cart.updateQuantity}
        onRemoveItem={cart.removeItem}
        onApplyCoupon={cart.applyCoupon}
        onRemoveCoupon={cart.removeCoupon}
      />
    </>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 flex-1">
          <p className="text-sm text-stone-600 dark:text-zinc-400">
            Loading catalog...
          </p>
        </div>
      }
    >
      <CatalogContent />
    </Suspense>
  );
}