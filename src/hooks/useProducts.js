import { useState, useMemo, useEffect, useCallback } from "react";

const PRODUCTS_API_URL = "https://dummyjson.com/products?limit=100";

export function useProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchProducts() {
      try {
        const res = await fetch(PRODUCTS_API_URL, {
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error(`Failed to fetch products (HTTP ${res.status})`);
        }
        const data = await res.json();
        if (!data || !Array.isArray(data.products)) {
          throw new Error("Received an unexpected response from the catalog API.");
        }
        setProducts(data.products);
        setError(null);
      } catch (err) {
        if (err?.name === "AbortError") return;
        setError(
          err instanceof Error && err.message
            ? err.message
            : "Unable to load products. Please try again."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchProducts();
    return () => controller.abort();
  }, [retryCount]);

  const categories = useMemo(() => {
    return [
      ...new Set(
        products
          .map((product) => product?.category)
          .filter((category) => typeof category === "string" && category.trim() !== "")
      ),
    ].sort();
  }, [products]);

  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    setRetryCount((count) => count + 1);
  }, []);

  return { products, categories, loading, error, retry };
}
