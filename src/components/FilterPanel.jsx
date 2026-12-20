import { useId } from "react";
import { SORT_OPTIONS, isPriceRangeInvalid } from "@/utils/filterProducts";

export function FilterPanel({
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
  hasActiveFilters = false,
  loading = false,
  inDrawer = false,
}) {
  const idPrefix = useId();
  const sortId = `${idPrefix}-sort`;
  const minPriceId = `${idPrefix}-min-price`;
  const maxPriceId = `${idPrefix}-max-price`;
  const priceErrorId = `${idPrefix}-price-error`;

  const invalidRange = isPriceRangeInvalid(minPrice, maxPrice);
  const selectedCount = selectedCategories.length;

  return (
    <div
      className={
        inDrawer
          ? "text-slate-900 dark:text-slate-100 space-y-6"
          : "p-5 border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 space-y-6 shadow-xs"
      }
    >
      {!inDrawer && (
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <h2 className="font-heading text-base font-semibold text-slate-900 dark:text-white">
            Filters
          </h2>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/35 dark:focus-visible:ring-blue-400/40"
            >
              Reset all
            </button>
          )}
        </div>
      )}

      <div>
        <label
          htmlFor={sortId}
          className="block font-heading text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2"
        >
          Sort by
        </label>
        <select
          id={sortId}
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
          className="w-full h-10 border border-slate-300 dark:border-slate-700 rounded-xl px-3 text-sm bg-slate-50 focus:bg-white dark:bg-slate-950 dark:focus:bg-slate-950 text-slate-900 dark:text-slate-100 cursor-pointer transition-colors focus:outline-none focus:ring-2 focus:ring-blue-600/25 focus:border-blue-600 dark:focus:ring-blue-400/30 dark:focus:border-blue-400"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value || "default"} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="pt-5 border-t border-slate-100 dark:border-slate-800">
        <fieldset>
          <legend className="font-heading text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
            Price range ($)
          </legend>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="min-w-0">
            <label
              htmlFor={minPriceId}
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              Min
            </label>
            <input
              id={minPriceId}
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={minPrice}
              onChange={(e) => onMinPriceChange(e.target.value)}
              placeholder="0"
              aria-invalid={invalidRange || undefined}
              aria-describedby={invalidRange ? priceErrorId : undefined}
              className={`w-full h-10 border rounded-xl px-3 text-sm bg-slate-50 focus:bg-white dark:bg-slate-950 dark:focus:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-colors focus:outline-none focus:ring-2 ${
                invalidRange
                  ? "border-rose-400 dark:border-rose-500 focus:ring-rose-500/25 focus:border-rose-500"
                  : "border-slate-300 dark:border-slate-700 focus:ring-blue-600/25 focus:border-blue-600 dark:focus:ring-blue-400/30 dark:focus:border-blue-400"
              }`}
            />
          </div>

          <div className="min-w-0">
            <label
              htmlFor={maxPriceId}
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              Max
            </label>
            <input
              id={maxPriceId}
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={maxPrice}
              onChange={(e) => onMaxPriceChange(e.target.value)}
              placeholder="Any"
              aria-invalid={invalidRange || undefined}
              aria-describedby={invalidRange ? priceErrorId : undefined}
              className={`w-full h-10 border rounded-xl px-3 text-sm bg-slate-50 focus:bg-white dark:bg-slate-950 dark:focus:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-colors focus:outline-none focus:ring-2 ${
                invalidRange
                  ? "border-rose-400 dark:border-rose-500 focus:ring-rose-500/25 focus:border-rose-500"
                  : "border-slate-300 dark:border-slate-700 focus:ring-blue-600/25 focus:border-blue-600 dark:focus:ring-blue-400/30 dark:focus:border-blue-400"
              }`}
            />
          </div>
        </div>

        {invalidRange && (
          <div
            id={priceErrorId}
            role="alert"
            className="mt-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/70 px-2.5 py-2 text-xs text-rose-700 dark:text-rose-300 flex items-center justify-between gap-2"
          >
            <span>Min price exceeds max price.</span>
            {onSwapPrices && (
              <button
                type="button"
                onClick={onSwapPrices}
                className="shrink-0 font-semibold underline underline-offset-2 hover:text-rose-900 dark:hover:text-rose-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40 rounded"
              >
                Swap
              </button>
            )}
          </div>
        )}
        </fieldset>
      </div>

      <div className="pt-5 border-t border-slate-100 dark:border-slate-800">
        <fieldset>
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <legend className="font-heading text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Categories
          </legend>
          {selectedCount > 0 && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900 text-[11px] font-semibold">
              {selectedCount} selected
            </span>
          )}
        </div>

        {loading ? (
          <div className="space-y-2 py-1" aria-hidden="true">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-6 rounded-md bg-slate-200/80 dark:bg-slate-800 animate-pulse"
              />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            No categories available.
          </p>
        ) : (
          <div
            className={
              inDrawer
                ? "space-y-1"
                : "space-y-0.5 max-h-60 overflow-y-auto pr-1"
            }
          >
            {categories.map((cat) => {
              const isChecked = selectedCategories.includes(cat);
              const labelText = cat.replaceAll("-", " ");
              return (
                <label
                  key={cat}
                  className={`flex items-center gap-2.5 py-1.5 px-2 rounded-lg text-sm capitalize cursor-pointer transition-colors ${
                    isChecked
                      ? "bg-blue-50/80 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200 font-medium"
                      : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => onToggleCategory(cat)}
                    className="w-4 h-4 shrink-0 rounded cursor-pointer accent-blue-600 dark:accent-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/35"
                  />
                  <span className="truncate">{labelText}</span>
                </label>
              );
            })}
          </div>
        )}
        </fieldset>
      </div>

      <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
        <button
          type="button"
          onClick={onClearFilters}
          className="w-full h-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white cursor-pointer text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/35 focus-visible:border-blue-600 dark:focus-visible:ring-blue-400/40"
        >
          Reset all filters
        </button>
      </div>
    </div>
  );
}
