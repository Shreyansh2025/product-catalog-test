export function FilterPanel({
  categories,
  selectedCategories,
  onToggleCategory,
  minPrice,
  maxPrice,
  onMinPriceChange,
  onMaxPriceChange,
  sortBy,
  onSortChange,
  onClearFilters,
  inDrawer = false,
}) {
  const isInvalidRange =
    String(minPrice).trim() !== "" &&
    String(maxPrice).trim() !== "" &&
    Number(minPrice) > Number(maxPrice);

  return (
    <div
      className={
        inDrawer
          ? "text-stone-900 dark:text-zinc-100 space-y-5"
          : "p-4 border border-stone-200 dark:border-zinc-800 rounded-xl bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 space-y-5 shadow-sm"
      }
    >
      <div>
        <label htmlFor="sort-by" className="block text-sm font-semibold mb-1.5">
          Sort by
        </label>
        <select
          id="sort-by"
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
          className="w-full border border-stone-300 dark:border-zinc-700 rounded-lg px-2.5 py-2 text-sm bg-stone-50 focus:bg-white dark:bg-zinc-950 dark:focus:bg-zinc-950 text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-900/20 focus:border-zinc-900 dark:focus:ring-zinc-100/25 dark:focus:border-zinc-400"
        >
          <option value="">Default</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="rating-desc">Rating: High to Low</option>
          <option value="fastest">Fastest delivery</option>
        </select>
      </div>

      <div>
        <p className="text-sm font-semibold mb-1.5">Price range</p>
        <div className="flex gap-2">
          <div className="flex-1 min-w-0">
            <label
              htmlFor="min-price"
              className="block text-xs text-stone-600 dark:text-zinc-400 mb-1"
            >
              Min
            </label>
            <input
              id="min-price"
              type="number"
              min="0"
              value={minPrice}
              onChange={(e) => onMinPriceChange(e.target.value)}
              placeholder="0"
              className="w-full border border-stone-300 dark:border-zinc-700 rounded-lg px-2.5 py-2 text-sm bg-stone-50 focus:bg-white dark:bg-zinc-950 dark:focus:bg-zinc-950 text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-900/20 focus:border-zinc-900 dark:focus:ring-zinc-100/25 dark:focus:border-zinc-400"
            />
          </div>
          <div className="flex-1 min-w-0">
            <label
              htmlFor="max-price"
              className="block text-xs text-stone-600 dark:text-zinc-400 mb-1"
            >
              Max
            </label>
            <input
              id="max-price"
              type="number"
              min="0"
              value={maxPrice}
              onChange={(e) => onMaxPriceChange(e.target.value)}
              placeholder="Any"
              className="w-full border border-stone-300 dark:border-zinc-700 rounded-lg px-2.5 py-2 text-sm bg-stone-50 focus:bg-white dark:bg-zinc-950 dark:focus:bg-zinc-950 text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-900/20 focus:border-zinc-900 dark:focus:ring-zinc-100/25 dark:focus:border-zinc-400"
            />
          </div>
        </div>
        {isInvalidRange && (
          <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
            Min price cannot be higher than max price.
          </p>
        )}
      </div>

      <div>
        <p className="text-sm font-semibold mb-1.5">Categories</p>
        <div
          className={
            inDrawer
              ? "space-y-1"
              : "space-y-0.5 max-h-56 overflow-y-auto pr-1"
          }
        >
          {categories.map((cat) => (
            <label
              key={cat}
              className="flex items-center gap-2.5 py-1 px-1.5 rounded-md text-sm capitalize cursor-pointer hover:bg-stone-100 dark:hover:bg-zinc-800/70"
            >
              <input
                type="checkbox"
                checked={selectedCategories.includes(cat)}
                onChange={() => onToggleCategory(cat)}
                className="w-4 h-4 shrink-0 cursor-pointer accent-zinc-900 dark:accent-zinc-100"
              />
              <span className="truncate">{cat.replaceAll("-", " ")}</span>
            </label>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={onClearFilters}
        className="w-full py-2 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer text-sm font-medium focus:outline-none focus:ring-2 focus:ring-zinc-900/20 focus:border-zinc-900 dark:focus:ring-zinc-100/25 dark:focus:border-zinc-400"
      >
        Clear filters
      </button>
    </div>
  );
}
