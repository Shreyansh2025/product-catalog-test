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
    <aside className="p-4 border border-gray-200 rounded-lg bg-white text-gray-900 space-y-5">
      <div>
        <label htmlFor="sort-by" className="block text-sm font-semibold mb-1">
          Sort by
        </label>
        <select
          id="sort-by"
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
          className="w-full border border-gray-300 rounded px-2 py-1.5 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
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
            <label htmlFor="min-price" className="block text-xs text-gray-600 mb-0.5">
              Min
            </label>
            <input
              id="min-price"
              type="number"
              min="0"
              value={minPrice}
              onChange={(e) => onMinPriceChange(e.target.value)}
              placeholder="0"
              className="w-full border border-gray-300 rounded px-2 py-1.5 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex-1">
            <label htmlFor="max-price" className="block text-xs text-gray-600 mb-0.5">
              Max
            </label>
            <input
              id="max-price"
              type="number"
              min="0"
              value={maxPrice}
              onChange={(e) => onMaxPriceChange(e.target.value)}
              placeholder="Any"
              className="w-full border border-gray-300 rounded px-2 py-1.5 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                className="cursor-pointer"
              />
              <span>{cat.replaceAll("-", " ")}</span>
            </label>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={onClearFilters}
        className="w-full py-1.5 rounded border border-gray-300 hover:bg-gray-100 cursor-pointer text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        Clear filters
      </button>
    </aside>
  );
}