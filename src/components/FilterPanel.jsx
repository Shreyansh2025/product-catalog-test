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
    <div className="text-stone-900 dark:text-zinc-100 space-y-5">
      {!inDrawer && (
        <div className="flex items-center justify-between pb-2.5 border-b border-stone-200 dark:border-zinc-800">
          <h2 className="text-sm font-semibold text-stone-900 dark:text-zinc-100">
            Filters
          </h2>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="text-xs font-medium text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-100 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/20 dark:focus-visible:ring-zinc-100/25"
            > 
              Reset all
            </button>
          )}
        </div>
      )}

      <div>
        <label
          htmlFor={sortId}
          className="block text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-zinc-400 mb-2"
        >
          Sort by
        </label>
        <select
          id={sortId}
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
          className="w-full h-9 border border-stone-300 dark:border-zinc-700 rounded-md px-2.5 text-sm bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 cursor-pointer transition-colors focus:outline-none focus:ring-2 focus:ring-stone-900/15 focus:border-stone-900 dark:focus:ring-zinc-100/20 dark:focus:border-zinc-400"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value || "default"} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="pt-4 border-t border-stone-200 dark:border-zinc-800">
        <fieldset>
          <legend className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-zinc-400 mb-2">
            Price ($)
          </legend>

          <div className="grid grid-cols-2 gap-2">
            <div className="min-w-0">
              <label
                htmlFor={minPriceId}
                className="block text-xs text-stone-500 dark:text-zinc-400 mb-1"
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
                className={`w-full h-9 border rounded-md px-2.5 text-sm bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-500 transition-colors focus:outline-none focus:ring-2 ${
                  invalidRange
                    ? "border-rose-400 dark:border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                    : "border-stone-300 dark:border-zinc-700 focus:ring-stone-900/15 focus:border-stone-900 dark:focus:ring-zinc-100/20 dark:focus:border-zinc-400"
                }`}
              />
            </div>

            <div className="min-w-0">
              <label
                htmlFor={maxPriceId}
                className="block text-xs text-stone-500 dark:text-zinc-400 mb-1"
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
                className={`w-full h-9 border rounded-md px-2.5 text-sm bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-500 transition-colors focus:outline-none focus:ring-2 ${
                  invalidRange
                    ? "border-rose-400 dark:border-rose-500 focus:ring-rose-500/20 focus:border-rose-500"
                    : "border-stone-300 dark:border-zinc-700 focus:ring-stone-900/15 focus:border-stone-900 dark:focus:ring-zinc-100/20 dark:focus:border-zinc-400"
                }`}
              />
            </div>
          </div>

          {invalidRange && (
            <div
              id={priceErrorId}
              role="alert"
              className="mt-2 rounded-md bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 px-2.5 py-1.5 text-xs text-rose-700 dark:text-rose-300 flex items-center justify-between gap-2"
            >
              <span>Min price exceeds max price.</span>
              {onSwapPrices && (
                <button
                  type="button"
                  onClick={onSwapPrices}
                  className="shrink-0 font-medium underline underline-offset-2 hover:text-rose-900 dark:hover:text-rose-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/30 rounded"
                >
                  Swap
                </button>
              )}
            </div>
          )}
        </fieldset>
      </div>

      <div className="pt-4 border-t border-stone-200 dark:border-zinc-800">
        <fieldset>
          <div className="flex items-center justify-between gap-2 mb-2">
            <legend className="text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-zinc-400">
              Categories
            </legend>
            {selectedCount > 0 && (
              <span className="text-sm text-stone-500 dark:text-zinc-400">
                {selectedCount} selected
              </span>
            )}
          </div>

          {loading ? (
            <div className="space-y-2 py-1" aria-hidden="true">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-5 rounded bg-stone-200/80 dark:bg-zinc-800 animate-pulse"
                />
              ))}
            </div>
          ) : categories.length === 0 ? (
            <p className="text-xs text-stone-500 dark:text-zinc-400">
              No categories available.
            </p>
          ) : (
            <div className="space-y-0.5">
              {categories.map((cat) => {
                const isChecked = selectedCategories.includes(cat);
                const labelText = cat.replaceAll("-", " ");
                return (
                  <label
                    key={cat}
                    className={`flex items-center gap-2.5 py-1 px-1.5 -mx-1.5 rounded-md text-medium capitalize cursor-pointer transition-colors ${
                      isChecked
                        ? "text-stone-900 dark:text-zinc-100 font-medium"
                        : "text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-900"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => onToggleCategory(cat)}
                      className="w-4 h-4 shrink-0 rounded cursor-pointer accent-blue-600 dark:accent-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/20 dark:focus-visible:ring-zinc-100/25"
                    />
                    <span className="truncate">{labelText}</span>
                  </label>
                );
              })}
            </div>
          )}
        </fieldset>
      </div>

      <div className="pt-4 border-t border-stone-200 dark:border-zinc-800">
        <button
          type="button"
          onClick={onClearFilters}
          className="w-full h-9 rounded-md border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-700 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800 hover:text-stone-900 dark:hover:text-zinc-100 cursor-pointer text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/20 dark:focus-visible:ring-zinc-100/25"
        >
          Reset all filters
        </button>
      </div>
    </div>
  );
}
