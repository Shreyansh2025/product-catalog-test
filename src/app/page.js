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

  const hasActiveFilters = catalog.activeChips.length > 0;
  const selectedProductQty = selectedProduct
    ? cart.items.find((item) => item.id === selectedProduct.id)?.quantity || 0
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
        <h1 className="sr-only">CatalogCore Product Catalog</h1>

        <div className="flex flex-col md:flex-row gap-6">
          {!error && isSidebarOpen && (
            <aside
              aria-label="Product filters"
              className="hidden md:block md:w-60 lg:w-64 shrink-0 sticky top-24 self-start max-h-[calc(100vh-7rem)] overflow-y-auto"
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
                      className="md:hidden inline-flex items-center gap-2 h-10 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/35"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0"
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
                        <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-blue-600 text-white dark:bg-blue-500 text-xs font-bold">
                          {catalog.activeFilterCount}
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsSidebarOpen((prev) => !prev)}
                      aria-expanded={isSidebarOpen}
                      className="hidden md:inline-flex items-center gap-2 h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/35"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="w-4 h-4 shrink-0 text-slate-500 dark:text-slate-400"
                        aria-hidden="true"
                      >
                        <rect width="18" height="18" x="3" y="3" rx="2" />
                        <path d="M9 3v18" />
                      </svg>
                      <span>
                        {isSidebarOpen ? "Hide filters" : "Show filters"}
                      </span>
                      {!isSidebarOpen && catalog.activeFilterCount > 0 && (
                        <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-blue-600 text-white dark:bg-blue-500 text-xs font-bold">
                          {catalog.activeFilterCount}
                        </span>
                      )}
                    </button>
                  </div>

                  <p
                    role="status"
                    aria-live="polite"
                    className="text-sm font-medium text-slate-600 dark:text-slate-400"
                  >
                    {catalog.resultsText}
                  </p>
                </div>

                {catalog.activeChips.length > 0 && (
                  <div
                    aria-label="Active filters"
                    className="flex flex-wrap items-center gap-2 mb-4"
                  >
                    {catalog.activeChips.map((chip) => (
                      <button
                        key={chip.key}
                        type="button"
                        onClick={chip.onRemove}
                        aria-label={`Remove filter ${chip.label}`}
                        className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full border border-blue-200 dark:border-blue-900 bg-blue-50/90 dark:bg-blue-950/50 text-blue-800 dark:text-blue-200 hover:bg-blue-100 dark:hover:bg-blue-950 text-xs font-semibold cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/35"
                      >
                        <span
                          className={chip.capitalize ? "capitalize" : undefined}
                        >
                          {chip.label}
                        </span>
                        <span
                          aria-hidden="true"
                          className="text-blue-500 dark:text-blue-400 text-sm leading-none"
                        >
                          ×
                        </span>
                      </button>
                    ))}

                    {catalog.activeChips.length > 1 && (
                      <button
                        type="button"
                        onClick={catalog.handleClearFilters}
                        className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline px-2 py-1 cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40"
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

      {selectedProduct && (
        <ProductModal
          key={selectedProduct.id}
          product={selectedProduct}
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
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-4 z-[70] sm:max-w-sm flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 px-4 py-3 shadow-lg"
        >
          <span className="w-6 h-6 rounded-full bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-3.5 h-3.5"
              aria-hidden="true"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </span>
          <p className="text-sm flex-1 min-w-0 truncate">
            Added <span className="font-semibold">{toast.title}</span>
          </p>
          <button
            type="button"
            onClick={() => {
              setToast(null);
              setSelectedProduct(null);
              setIsCartOpen(true);
            }}
            className="shrink-0 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer rounded px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/35"
          >
            View Cart
          </button>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="shrink-0 w-6 h-6 flex items-center justify-center rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/35"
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
      />
    </>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-10 flex-1">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Loading catalog...
          </p>
        </div>
      }
    >
      <CatalogContent />
    </Suspense>
  );
}
