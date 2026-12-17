"use client";
import { useState, useMemo } from "react";
import ProductCard from "@/components/ProductCard";
import { SearchBar } from "@/components/SearchBar";
import { useProducts } from "@/hooks/useProducts";
import { useDebounce } from "@/hooks/useDebounce";
import { filterProducts } from "@/utils/filterProducts";

export default function Home() {
  const { products, loading, error, retry } = useProducts();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  const filteredProducts = useMemo(
    () => filterProducts(products, { search: debouncedSearch }),
    [products, debouncedSearch]
  );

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

      {filteredProducts.length === 0 ? (
        <div className="py-12 text-center">
          <p className="text-gray-500 mb-3">No products found.</p>
          <button
            onClick={() => setSearch("")}
            className="px-4 py-2 rounded border border-gray-300 bg-white text-gray-900 hover:bg-gray-100 cursor-pointer"
          >
            Clear search
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </main>
  );
}