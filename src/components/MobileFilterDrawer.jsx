"use client";
import { useRef } from "react";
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
  const drawerRef = useRef(null);
  const closeButtonRef = useRef(null);

  useDialogFocus({
    isOpen,
    onClose,
    containerRef: drawerRef,
    initialFocusRef: closeButtonRef,
  });

  if (!isOpen) return null;

  return (
    <div
      className="md:hidden fixed inset-0 z-50 flex bg-slate-950/50 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <aside
        ref={drawerRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="mobile-filter-title"
        onClick={(e) => e.stopPropagation()}
        className="w-[88vw] max-w-sm h-full bg-white dark:bg-slate-900 flex flex-col shadow-2xl border-r border-slate-200 dark:border-slate-800 focus:outline-none"
      >
        <div className="flex items-center justify-between px-4 py-3.5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
          <h2
            id="mobile-filter-title"
            className="font-heading text-base font-semibold text-slate-900 dark:text-white"
          >
            Filters &amp; Sort
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close filters"
            className="inline-flex items-center justify-center h-9 px-3 text-sm font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/35 dark:focus-visible:ring-blue-400/40"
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

        <div className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 p-4">
          <button
            type="button"
            onClick={onClose}
            className="w-full h-11 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400 text-white text-sm font-semibold cursor-pointer transition-colors shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
          >
            Show {productCountLabel}
          </button>
        </div>
      </aside>
    </div>
  );
}
