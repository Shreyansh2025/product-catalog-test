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

const VALID_SORTS = ["price-asc", "price-desc", "rating-desc"];

function parsePriceParam(value) {
  if (!value || value.trim() === "") return "";
  const num = Number(value);
  return !Number.isNaN(num) && num >= 0 ? value.trim() : "";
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
  const [sortBy, setSortBy] = useState(() => {
    const param = searchParams.get("sort");
    return VALID_SORTS.includes(param) ? param : "";
  });

  const { products, categories, loading, error, retry } = useProducts();
  const cart = useCart();
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams();

    if (debouncedSearch.trim()) params.set("q", debouncedSearch.trim());
    if (selectedCategories.length > 0) {
      params.set("categories", selectedCategories.join(","));
    }
    if (String(minPrice).trim() !== "") params.set("min", String(minPrice).trim());
    if (String(maxPrice).trim() !== "") params.set("max", String(maxPrice).trim());
    if (sortBy) params.set("sort", sortBy);

    const queryString = params.toString();
    if (queryString === searchParams.toString()) return;

    router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
      scroll: false,
    });
  }, [
    debouncedSearch,
    selectedCategories,
    minPrice,
    maxPrice,
    sortBy,
    router,
    pathname,
    searchParams,
  ]);
  const filteredProducts = useMemo(
    () =>
      filterProducts(products, {
        search: debouncedSearch,
        selectedCategories,
        minPrice,
        maxPrice,
        sortBy,
      }),
    [products, debouncedSearch, selectedCategories, minPrice, maxPrice, sortBy]
  );

  function handleToggleCategory(cat) {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  }

  function handleClearFilters() {
    setSearch("");
    setSelectedCategories([]);
    setMinPrice("");
    setMaxPrice("");
    setSortBy("");
  }


  
  return (
    <main className="p-6 max-w-7xl mx-auto w-full">
      <header className="flex items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-stone-900 dark:text-zinc-100">
          Product Catalog
        </h1>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="px-4 py-2 rounded border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 text-sm font-medium cursor-pointer focus:outline-none focus:ring-2 focus:ring-zinc-900/20 focus:border-zinc-900 dark:focus:ring-zinc-100/25 dark:focus:border-zinc-400"
          >
            Cart ({cart.itemCount})
          </button>
        </div>
      </header>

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
        <>
          <div className="mb-6">
            <SearchBar value={search} onChange={setSearch} />
          </div>

          <div className="flex flex-col md:flex-row gap-6">
            <div className="md:w-64 shrink-0">
              <FilterPanel
                categories={categories}
                selectedCategories={selectedCategories}
                onToggleCategory={handleToggleCategory}
                minPrice={minPrice}
                maxPrice={maxPrice}
                onMinPriceChange={setMinPrice}
                onMaxPriceChange={setMaxPrice}
                sortBy={sortBy}
                onSortChange={setSortBy}
                onClearFilters={handleClearFilters}
              />
            </div>

            <div className="flex-1">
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
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {filteredProducts.map((product) => {
                    const inCart = cart.items.find(
                      (item) => item.id === product.id
                    );
                    return (
                      <ProductCard
                        key={product.id}
                        product={product}
                        onAddToCart={cart.addItem}
                        quantityInCart={inCart ? inCart.quantity : 0}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </>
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
    </main>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <p className="p-6 text-stone-600 dark:text-zinc-400">
          Loading catalog...
        </p>
      }
    >
      <CatalogContent />
    </Suspense>
  );
}