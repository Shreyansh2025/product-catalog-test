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
}) {
  return (
    <aside className="p-4 border border-stone-200 dark:border-zinc-800 rounded-lg bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 space-y-5">
      <div>
        <label htmlFor="sort-by" className="block text-sm font-semibold mb-1">
          Sort by
        </label>
        <select
          id="sort-by"
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
          className="w-full border border-stone-300 dark:border-zinc-700 rounded px-2 py-1.5 bg-stone-50 focus:bg-white dark:bg-zinc-950 dark:focus:bg-zinc-950 text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-900/20 focus:border-zinc-900 dark:focus:ring-zinc-100/25 dark:focus:border-zinc-400"
        >
          <option value="">Default</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="rating-desc">Rating: High to Low</option>
        </select>
      </div>

      <div>
        <p className="text-sm font-semibold mb-1">Price range</p>
        <div className="flex gap-2">
          <div className="flex-1">
            <label
              htmlFor="min-price"
              className="block text-xs text-stone-600 dark:text-zinc-400 mb-0.5"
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
              className="w-full border border-stone-300 dark:border-zinc-700 rounded px-2 py-1.5 bg-stone-50 focus:bg-white dark:bg-zinc-950 dark:focus:bg-zinc-950 text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-900/20 focus:border-zinc-900 dark:focus:ring-zinc-100/25 dark:focus:border-zinc-400"
            />
          </div>
          <div className="flex-1">
            <label
              htmlFor="max-price"
              className="block text-xs text-stone-600 dark:text-zinc-400 mb-0.5"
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
              className="w-full border border-stone-300 dark:border-zinc-700 rounded px-2 py-1.5 bg-stone-50 focus:bg-white dark:bg-zinc-950 dark:focus:bg-zinc-950 text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-900/20 focus:border-zinc-900 dark:focus:ring-zinc-100/25 dark:focus:border-zinc-400"
            />
          </div>
        </div>
      </div>

      <div>
        <p className="text-sm font-semibold mb-1">Categories</p>
        <div className="space-y-1 max-h-48 overflow-y-auto">
          {categories.map((cat) => (
            <label
              key={cat}
              className="flex items-center gap-2 text-sm capitalize cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selectedCategories.includes(cat)}
                onChange={() => onToggleCategory(cat)}
                className="cursor-pointer accent-zinc-900 dark:accent-zinc-100"
              />
              <span>{cat.replaceAll("-", " ")}</span>
            </label>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={onClearFilters}
        className="w-full py-1.5 rounded border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/20 focus:border-zinc-900 dark:focus:ring-zinc-100/25 dark:focus:border-zinc-400"
      >
        Clear filters
      </button>
    </aside>
  );
}