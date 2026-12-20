"use client";
import { FilterPanel } from "@/components/FilterPanel";
import { useDialogFocus } from "@/hooks/useDialogFocus";

export function MobileFilterDrawer({
  isOpen,
  onClose,
  categories,
  selectedCategories,
  onToggleCategory,
  minPrice,
  maxPrice,
  onMinPriceChange,
  onMaxPriceChange,
  onSwapPrices,
  sortBy,
  onSortChange,
  onClearFilters,
  hasActiveFilters,
  productCountLabel,
}) {
  useDialogFocus({ isOpen, onClose });

  if (!isOpen) return null;

  return (
    <div
      className="md:hidden fixed inset-0 z-50 flex bg-black/50"
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="mobile-filter-title"
        onClick={(e) => e.stopPropagation()}
        className="w-[88vw] max-w-sm h-full bg-white dark:bg-zinc-950 flex flex-col shadow-xl border-r border-stone-200 dark:border-zinc-800"
      >
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-stone-200 dark:border-zinc-800">
          <h2
            id="mobile-filter-title"
            className="text-sm font-semibold text-stone-900 dark:text-zinc-100"
          >
            Filters &amp; Sort
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close filters"
            className="px-2 py-1 text-sm font-medium text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 rounded-md cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/20 dark:focus-visible:ring-zinc-100/25"
          >
            Close
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain p-4">
          <FilterPanel
            inDrawer
            categories={categories}
            selectedCategories={selectedCategories}
            onToggleCategory={onToggleCategory}
            minPrice={minPrice}
            maxPrice={maxPrice}
            onMinPriceChange={onMinPriceChange}
            onMaxPriceChange={onMaxPriceChange}
            onSwapPrices={onSwapPrices}
            sortBy={sortBy}
            onSortChange={onSortChange}
            onClearFilters={onClearFilters}
            hasActiveFilters={hasActiveFilters}
          />
        </div>

        <div className="border-t border-stone-200 dark:border-zinc-800 p-4">
          <button
            type="button"
            onClick={onClose}
            className="w-full h-10 px-4 rounded-md bg-stone-900 hover:bg-stone-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/25 dark:focus-visible:ring-zinc-100/30"
          >
            Show {productCountLabel}
          </button>
        </div>
      </aside>
    </div>
  );
}
