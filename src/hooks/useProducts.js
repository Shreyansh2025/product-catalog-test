import { useState,useMemo,useEffect } from "react";


export function useProducts(){
    
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [retryCount, setRetryCount] = useState(0);
    
    useEffect(() => {
        const controller = new AbortController();
        
        async function fetchProducts() {
            try {
                const res = await fetch("https://dummyjson.com/products?limit=100", {
                    signal: controller.signal,
                });
                if (!res.ok) throw new Error("Failed to fetch products");
                const data = await res.json();
                setProducts(data.products ?? []);
                setError(null);
            } catch (err) {
                if (err.name === "AbortError") return;
                setError(err.message);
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
    return [...new Set(products.map((p) => p.category))].sort();
  }, [products]);
  function handleRetry() {
    setLoading(true);
    setError(null);
    setRetryCount((count) => count + 1);
  }

return { products ,categories,loading, error,retry:handleRetry};
}