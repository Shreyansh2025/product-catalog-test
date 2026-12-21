"use client";
import { useState, useEffect, useCallback, Suspense } from "react";
import { Header } from "@/components/Header";
import { FilterPanel } from "@/components/FilterPanel";
import { MobileFilterDrawer } from "@/components/MobileFilterDrawer";
import { ProductGrid } from "@/components/ProductGrid";
import { Pagination } from "@/components/Pagination";
import { ProductModal } from "@/components/ProductModal";
import { CartDrawer } from "@/components/CartDrawer";
import { useProducts } from "@/hooks/useProducts";
import { useCatalogState } from "@/hooks/useCatalogState";
import { useCart } from "@/hooks/useCart";

function CatalogContent() {
  const { products, categories, loading, error, retry } = useProducts();
  const catalog = useCatalogState({ products, loading, error });
  const cart = useCart();

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleAddToCart = useCallback(
    (product) => {
      const added = cart.addItem(product);
      if (added) {
        setToast({ id: Date.now(), title: product.title });
      }
    },
    [cart]
  );

  const handleSelectCartItem = useCallback(
    (item) => {
      const fullProduct =
        products.find((product) => String(product.id) === String(item.id)) ||
        item;
      setIsCartOpen(false);
      setSelectedProduct(fullProduct);
    },
    [products]
  );

  const hasActiveFilters = catalog.activeChips.length > 0;
  const activeSelectedProduct = selectedProduct
    ? products.find(
        (product) => String(product.id) === String(selectedProduct.id)
      ) || selectedProduct
    : null;
  const selectedProductQty = activeSelectedProduct
    ? cart.items.find(
        (item) => String(item.id) === String(activeSelectedProduct.id)
      )?.quantity || 0
    : 0;

  return (
    <>
      <Header
        search={catalog.search}
        onSearchChange={catalog.handleSearchChange}
        onClearSearch={catalog.handleClearSearch}
        cartItemCount={cart.itemCount}
        onOpenCart={() => {
          setToast(null);
          setIsCartOpen(true);
        }}
        onResetCatalog={catalog.handleClearFilters}
      />

      <main
        id="main-content"
        className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 flex-1"
      >
        <h1 className="sr-only">Product Catalog</h1>

        <div className="flex flex-col md:flex-row gap-6">
          {!error && isSidebarOpen && (
            <aside
              aria-label="Product filters"
              className="hidden md:block md:w-60 lg:w-64 shrink-0 self-start pb-4 md:pr-5 md:border-r md:border-stone-200 dark:md:border-zinc-800"
            >
              <FilterPanel
                categories={categories}
                selectedCategories={catalog.selectedCategories}
                onToggleCategory={catalog.handleToggleCategory}
                minPrice={catalog.minPrice}
                maxPrice={catalog.maxPrice}
                onMinPriceChange={catalog.handleMinPriceChange}
                onMaxPriceChange={catalog.handleMaxPriceChange}
                onSwapPrices={catalog.handleSwapPrices}
                sortBy={catalog.sortBy}
                onSortChange={catalog.handleSortChange}
                onClearFilters={catalog.handleClearFilters}
                hasActiveFilters={hasActiveFilters}
                loading={loading}
              />
            </aside>
          )}

          <div className="flex-1 min-w-0">
            {!loading && !error && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsFilterOpen(true)}
                      className="md:hidden inline-flex items-center gap-2 h-9 px-3 rounded-md border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-800 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/20 dark:focus-visible:ring-zinc-100/25"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="w-4 h-4 text-stone-500 dark:text-zinc-400 shrink-0"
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
                      {catalog.activeFilterCount > 0 && (
                        <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-blue-600 text-white dark:bg-zinc-100 dark:text-zinc-950 text-xs font-medium">
                          {catalog.activeFilterCount}
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsSidebarOpen((prev) => !prev)}
                      aria-expanded={isSidebarOpen}
                      className="hidden md:inline-flex items-center gap-1.5 px-2 py-1.5 -ml-2 rounded-md text-stone-600 dark:text-zinc-400 hover:bg-stone-200/60 dark:hover:bg-zinc-800/80 hover:text-stone-900 dark:hover:text-zinc-100 text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/20 dark:focus-visible:ring-zinc-100/25"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="w-4 h-4 shrink-0"
                        aria-hidden="true"
                      >
                        <rect width="18" height="18" x="3" y="3" rx="2" />
                        <path d="M9 3v18" />
                      </svg>
                      <span>
                        {isSidebarOpen ? "Hide filters" : "Show filters"}
                      </span>
                      {!isSidebarOpen && catalog.activeFilterCount > 0 && (
                        <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-blue-600 text-white dark:bg-zinc-100 dark:text-zinc-950 text-xs font-medium">
                          {catalog.activeFilterCount}
                        </span>
                      )}
                    </button>
                  </div>

                  <p
                    role="status"
                    aria-live="polite"
                    className="text-sm text-stone-500 dark:text-zinc-400"
                  >
                    {catalog.resultsText}
                  </p>
                </div>

                {catalog.activeChips.length > 0 && (
                  <div
                    aria-label="Active filters"
                    className="flex flex-wrap items-center gap-1.5 mb-4"
                  >
                    {catalog.activeChips.map((chip) => (
                      <button
                        key={chip.key}
                        type="button"
                        onClick={chip.onRemove}
                        aria-label={`Remove filter ${chip.label}`}
                        className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-700 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800 text-xs font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/20 dark:focus-visible:ring-zinc-100/25"
                      >
                        <span
                          className={chip.capitalize ? "capitalize" : undefined}
                        >
                          {chip.label}
                        </span>
                        <span
                          aria-hidden="true"
                          className="text-stone-400 dark:text-zinc-500 text-sm leading-none"
                        >
                          ×
                        </span>
                      </button>
                    ))}

                    {catalog.activeChips.length > 1 && (
                      <button
                        type="button"
                        onClick={catalog.handleClearFilters}
                        className="text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline px-1.5 py-1 cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/30"
                      >
                        Clear all
                      </button>
                    )}
                  </div>
                )}
              </>
            )}

            <ProductGrid
              products={catalog.paginatedProducts}
              loading={loading}
              error={error}
              onRetry={retry}
              cartItems={cart.items}
              onAddToCart={handleAddToCart}
              onSelectProduct={setSelectedProduct}
              invalidPriceRange={catalog.invalidPriceRange}
              searchQuery={catalog.effectiveSearch}
              selectedCategories={catalog.selectedCategories}
              onSwapPrices={catalog.handleSwapPrices}
              onClearPriceRange={catalog.handleClearPriceRange}
              onClearSearch={catalog.handleClearSearch}
              onClearFilters={catalog.handleClearFilters}
              isSidebarOpen={isSidebarOpen}
            />

            {!loading && !error && catalog.filteredProducts.length > 0 && (
              <Pagination
                currentPage={catalog.currentPage}
                totalPages={catalog.totalPages}
                onPageChange={catalog.handlePageChange}
              />
            )}
          </div>
        </div>
      </main>

      <MobileFilterDrawer
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        categories={categories}
        selectedCategories={catalog.selectedCategories}
        onToggleCategory={catalog.handleToggleCategory}
        minPrice={catalog.minPrice}
        maxPrice={catalog.maxPrice}
        onMinPriceChange={catalog.handleMinPriceChange}
        onMaxPriceChange={catalog.handleMaxPriceChange}
        onSwapPrices={catalog.handleSwapPrices}
        sortBy={catalog.sortBy}
        onSortChange={catalog.handleSortChange}
        onClearFilters={catalog.handleClearFilters}
        hasActiveFilters={hasActiveFilters}
        productCountLabel={catalog.productCountLabel}
      />

      {activeSelectedProduct && (
        <ProductModal
          key={activeSelectedProduct.id}
          product={activeSelectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
          quantityInCart={selectedProductQty}
        />
      )}

      {toast && !isCartOpen && (
        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-4 z-[70] sm:max-w-sm flex items-center gap-2.5 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 px-3.5 py-2.5 shadow-lg"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0"
            aria-hidden="true"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
          <p className="text-sm flex-1 min-w-0 truncate">
            Added <span className="font-medium">{toast.title}</span>
          </p>
          <button
            type="button"
            onClick={() => {
              setToast(null);
              setSelectedProduct(null);
              setIsCartOpen(true);
            }}
            className="shrink-0 text-xs font-medium text-stone-900 dark:text-zinc-100 underline underline-offset-2 hover:opacity-80 cursor-pointer rounded px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/20 dark:focus-visible:ring-zinc-100/25"
          >
            View Cart
          </button>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="shrink-0 w-6 h-6 flex items-center justify-center rounded text-stone-400 hover:text-stone-700 dark:hover:text-zinc-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/20 dark:focus-visible:ring-zinc-100/25"
          >
            ×
          </button>
        </div>
      )}

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart.items}
        coupon={cart.coupon}
        couponFeedback={cart.couponFeedback}
        subtotal={cart.subtotal}
        discount={cart.discount}
        total={cart.total}
        itemCount={cart.itemCount}
        onUpdateQuantity={cart.updateQuantity}
        onRemoveItem={cart.removeItem}
        onClearCart={cart.clearCart}
        onApplyCoupon={cart.applyCoupon}
        onRemoveCoupon={cart.removeCoupon}
        onSelectItem={handleSelectCartItem}
      />
    </>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-10 flex-1">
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
