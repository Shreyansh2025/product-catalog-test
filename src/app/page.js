"use client";
import ProductCard from "@/components/ProductCard";
import { useProducts} from "@/hooks/useProducts"


export default function Home() {
  
  const {products,categories, loading, error, retry} = useProducts();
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
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-6">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}