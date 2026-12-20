import { describe, it, expect, vi, afterEach } from "vitest";
import { renderHook, waitFor, act } from "@testing-library/react";
import { useProducts } from "@/hooks/useProducts";

describe("useProducts", () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("fetches products once and extracts sorted unique categories", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        products: [
          { id: 1, title: "Watch", category: "watches", price: 100 },
          { id: 2, title: "Lipstick", category: "beauty", price: 20 },
          { id: 3, title: "Clock", category: "watches", price: 50 },
        ],
      }),
    });
    global.fetch = fetchMock;

    const { result } = renderHook(() => useProducts());
    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://dummyjson.com/products?limit=100",
      expect.objectContaining({ signal: expect.any(AbortSignal) })
    );
    expect(result.current.error).toBeNull();
    expect(result.current.products).toHaveLength(3);
    expect(result.current.categories).toEqual(["beauty", "watches"]);
  });

  it("exits loading state on API error and recovers when retry() is called", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        status: 503,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          products: [{ id: 1, title: "Recovered Item", category: "gadgets", price: 99 }],
        }),
      });
    global.fetch = fetchMock;

    const { result } = renderHook(() => useProducts());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toMatch(/503/);
    expect(result.current.products).toEqual([]);

    act(() => {
      result.current.retry();
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.products).toHaveLength(1);
    });

    expect(result.current.error).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("aborts in-flight fetch on unmount", () => {
    let capturedSignal = null;
    global.fetch = vi.fn().mockImplementation((_url, options) => {
      capturedSignal = options?.signal;
      return new Promise(() => {});
    });

    const { unmount } = renderHook(() => useProducts());
    expect(capturedSignal).not.toBeNull();
    expect(capturedSignal.aborted).toBe(false);

    unmount();
    expect(capturedSignal.aborted).toBe(true);
  });
});
