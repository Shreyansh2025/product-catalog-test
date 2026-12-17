"use client";
import { useState, useMemo } from "react";
import ProductCard from "@/components/ProductCard";
import { SearchBar } from "@/components/SearchBar";
import { FilterPanel } from "@/components/FilterPanel";
import { useProducts } from "@/hooks/useProducts";
import { useDebounce } from "@/hooks/useDebounce";
import { filterProducts } from "@/utils/filterProducts";

export default function Home() {
  const { products, categories, loading, error, retry } = useProducts();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("");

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

  if (loading) return <p className="p-6">Loading products...</p>;
  if (error) {
    return (
      <div className="p-6 flex flex-col items-start gap-3">
        <p className="text-red-600">Error: {error}</p>
        <button
          onClick={retry}
          className="px-4 py-2 rounded border border-gray-300 bg-white text-gray-900 hover:bg-gray-100 cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <main className="p-6 max-w-7xl mx-auto w-full">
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
            <div className="py-12 text-center">
              <p className="text-gray-500 mb-3">No products found.</p>
              <button
                onClick={handleClearFilters}
                className="px-4 py-2 rounded border border-gray-300 bg-white text-gray-900 hover:bg-gray-100 cursor-pointer"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}