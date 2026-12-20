import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import {
  parseCatalogSearchParams,
  buildCatalogSearchParams,
  buildCatalogUrl,
} from "@/utils/catalogUrl";

let currentSearchString = "";
const pushMock = vi.fn();
const replaceMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
    replace: replaceMock,
  }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(currentSearchString),
}));

import { useCatalogState } from "@/hooks/useCatalogState";

const TEST_PRODUCTS = Array.from({ length: 15 }, (_, index) => ({
  id: index + 1,
  title: index % 2 === 0 ? `Smart Watch ${index + 1}` : `Desk Lamp ${index + 1}`,
  category: index % 2 === 0 ? "watches" : "lighting",
  price: (index + 1) * 20,
  rating: 4 + (index % 10) * 0.1,
}));

describe("catalogUrl pure utilities", () => {
  it("restores filters, categories, price range, sort, and page from URL", () => {
    const parsed = parseCatalogSearchParams(
      "?q=+watch+&categories=watches,lighting&min=40&max=250&sort=rating-asc&page=2"
    );
    expect(parsed).toEqual({
      search: "watch",
      selectedCategories: ["watches", "lighting"],
      minPrice: "40",
      maxPrice: "250",
      sortBy: "rating-asc",
      page: 2,
    });
  });

  it("handles invalid query parameters safely", () => {
    const parsed = parseCatalogSearchParams(
      "?q=+++&categories=,,watches,watches,&min=-50&max=abc&sort=invalid-sort&page=-3"
    );
    expect(parsed).toEqual({
      search: "",
      selectedCategories: ["watches"],
      minPrice: "",
      maxPrice: "",
      sortBy: "",
      page: 1,
    });
  });

  it("omits unnecessary and default query parameters when building URLs", () => {
    expect(
      buildCatalogUrl("/", {
        search: "   ",
        selectedCategories: [],
        minPrice: "",
        maxPrice: "-10",
        sortBy: "not-real",
        page: 1,
      })
    ).toBe("/");

    const params = buildCatalogSearchParams({
      search: "  lamp ",
      selectedCategories: ["lighting", "lighting"],
      minPrice: "20",
      maxPrice: "100",
      sortBy: "rating-asc",
      page: 2,
    });
    expect(params.toString()).toBe(
      "q=lamp&categories=lighting&min=20&max=100&sort=rating-asc&page=2"
    );
  });
});

describe("useCatalogState URL synchronization", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    currentSearchString = "";
    pushMock.mockImplementation((url) => {
      const idx = url.indexOf("?");
      currentSearchString = idx === -1 ? "" : url.slice(idx + 1);
    });
    replaceMock.mockImplementation((url) => {
      const idx = url.indexOf("?");
      currentSearchString = idx === -1 ? "" : url.slice(idx + 1);
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    pushMock.mockReset();
    replaceMock.mockReset();
  });

  it("restores initial filters from URL and filters products accordingly", () => {
    currentSearchString = "q=watch&categories=watches&sort=price-desc";

    const { result } = renderHook(() =>
      useCatalogState({ products: TEST_PRODUCTS, loading: false, error: null })
    );

    expect(result.current.search).toBe("watch");
    expect(result.current.selectedCategories).toEqual(["watches"]);
    expect(result.current.sortBy).toBe("price-desc");
    expect(result.current.filteredProducts.every((p) => p.category === "watches")).toBe(
      true
    );
    expect(result.current.filteredProducts[0].price).toBeGreaterThan(
      result.current.filteredProducts[1].price
    );
  });

  it("updates URL when debounced search or instant filters change and clears unnecessary params", () => {
    const { result, rerender } = renderHook(() =>
      useCatalogState({ products: TEST_PRODUCTS, loading: false, error: null })
    );

    // Debounced search update
    act(() => {
      result.current.handleSearchChange("  Lamp ");
    });
    expect(pushMock).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(pushMock).toHaveBeenCalledWith("/?q=Lamp", { scroll: false });
    rerender();

    // Category toggle keeps search and updates URL
    act(() => {
      result.current.handleToggleCategory("lighting");
    });
    expect(pushMock).toHaveBeenLastCalledWith("/?q=Lamp&categories=lighting", {
      scroll: false,
    });
    rerender();

    // Sort change updates URL with rating-asc
    act(() => {
      result.current.handleSortChange("rating-asc");
    });
    expect(pushMock).toHaveBeenLastCalledWith(
      "/?q=Lamp&categories=lighting&sort=rating-asc",
      { scroll: false }
    );
    rerender();

    // Clear all removes all parameters
    act(() => {
      result.current.handleClearFilters();
    });
    expect(pushMock).toHaveBeenLastCalledWith("/", { scroll: false });
  });

  it("normalizes invalid query parameters via router.replace without creating history loops", () => {
    currentSearchString = "sort=bogus&min=-10&page=0&categories=watches";

    const { rerender } = renderHook(() =>
      useCatalogState({ products: TEST_PRODUCTS, loading: false, error: null })
    );

    expect(replaceMock).toHaveBeenCalledTimes(1);
    expect(replaceMock).toHaveBeenCalledWith("/?categories=watches", {
      scroll: false,
    });
    expect(pushMock).not.toHaveBeenCalled();

    // Re-rendering with normalized URL must NOT trigger another replace
    rerender();
    expect(replaceMock).toHaveBeenCalledTimes(1);
  });

  it("restores previous state cleanly on browser Back/Forward without overwriting history", () => {
    currentSearchString = "q=Lamp&sort=price-asc";

    const { result, rerender } = renderHook(() =>
      useCatalogState({ products: TEST_PRODUCTS, loading: false, error: null })
    );
    expect(result.current.search).toBe("Lamp");
    expect(result.current.sortBy).toBe("price-asc");

    pushMock.mockClear();
    replaceMock.mockClear();

    // Simulate browser Back navigating to "/"
    currentSearchString = "";
    rerender();

    expect(result.current.search).toBe("");
    expect(result.current.sortBy).toBe("");
    expect(result.current.filteredProducts).toHaveLength(TEST_PRODUCTS.length);

    // Advancing timers must NOT push the old debounced search back into the URL
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(pushMock).not.toHaveBeenCalled();
    expect(replaceMock).not.toHaveBeenCalled();
  });

  it("applies optimistic category and sort updates immediately before router.push resolves", () => {
    // Simulate async router.push that has not updated searchParams yet
    pushMock.mockImplementation(() => {});

    const { result } = renderHook(() =>
      useCatalogState({ products: TEST_PRODUCTS, loading: false, error: null })
    );

    act(() => {
      result.current.handleToggleCategory("watches");
    });

    // Category state updates synchronously even before useSearchParams changes
    expect(result.current.selectedCategories).toEqual(["watches"]);
    expect(pushMock).toHaveBeenCalledWith("/?categories=watches", {
      scroll: false,
    });
  });
});
