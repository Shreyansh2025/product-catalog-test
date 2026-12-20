import { useState, useMemo, useEffect } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useDebounce } from "@/hooks/useDebounce";
import {
  SORT_LABELS,
  filterProducts,
  isPriceRangeInvalid,
} from "@/utils/filterProducts";
import {
  parsePriceParam,
  parseCatalogSearchParams,
  buildCatalogSearchParams,
} from "@/utils/catalogUrl";

export const ITEMS_PER_PAGE = 12;

export function useCatalogState({ products, loading, error }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const rawQuery = searchParams.toString();

  const urlState = useMemo(() => parseCatalogSearchParams(rawQuery), [rawQuery]);

  // Keep a short-lived local draft keyed to rawQuery so checkboxes/inputs update
  // immediately during async router.push() transitions and snap back to URL on Back/Forward.
  const [draft, setDraft] = useState({ urlKey: rawQuery, ...urlState });
  const activeState = draft.urlKey === rawQuery ? draft : urlState;

  const {
    search,
    selectedCategories,
    minPrice,
    maxPrice,
    sortBy,
    page: currentPage,
  } = activeState;

  const debouncedSearch = useDebounce(search, 300);
  const debouncedMinPrice = useDebounce(minPrice, 300);
  const debouncedMaxPrice = useDebounce(maxPrice, 300);

  // Only wait for debounce while the user is editing a text input; snap immediately on URL changes.
  const effectiveSearch =
    search !== urlState.search ? debouncedSearch : urlState.search;
  const effectiveMinPrice =
    minPrice !== urlState.minPrice ? debouncedMinPrice : urlState.minPrice;
  const effectiveMaxPrice =
    maxPrice !== urlState.maxPrice ? debouncedMaxPrice : urlState.maxPrice;

  const filteredProducts = useMemo(
    () =>
      filterProducts(products, {
        search: effectiveSearch,
        selectedCategories,
        minPrice: effectiveMinPrice,
        maxPrice: effectiveMaxPrice,
        sortBy,
      }),
    [
      products,
      effectiveSearch,
      selectedCategories,
      effectiveMinPrice,
      effectiveMaxPrice,
      sortBy,
    ]
  );

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / ITEMS_PER_PAGE)
  );
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedProducts = filteredProducts.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  // Keep the requested ?page= param intact until products finish loading.
  const pageForUrl = loading || error ? currentPage : safePage;

  const isInstantUpdatePending =
    draft.urlKey === rawQuery &&
    (selectedCategories.join(",") !== urlState.selectedCategories.join(",") ||
      sortBy !== urlState.sortBy ||
      currentPage !== urlState.page);

  const textSettled =
    effectiveSearch === search &&
    effectiveMinPrice === minPrice &&
    effectiveMaxPrice === maxPrice;

  useEffect(() => {
    if (isInstantUpdatePending || !textSettled) return;

    const nextSearch = effectiveSearch.trim();
    const nextMin = parsePriceParam(effectiveMinPrice);
    const nextMax = parsePriceParam(effectiveMaxPrice);
    const textChanged =
      nextSearch !== urlState.search ||
      nextMin !== urlState.minPrice ||
      nextMax !== urlState.maxPrice;

    const nextQuery = buildCatalogSearchParams({
      search: nextSearch,
      selectedCategories: urlState.selectedCategories,
      minPrice: nextMin,
      maxPrice: nextMax,
      sortBy: urlState.sortBy,
      page: textChanged ? 1 : pageForUrl,
    }).toString();

    if (nextQuery === rawQuery) return;

    const nextUrl = nextQuery ? `${pathname}?${nextQuery}` : pathname;
    if (textChanged) {
      router.push(nextUrl, { scroll: false });
    } else {
      // Silently clean invalid or out-of-range query params without adding history entries.
      router.replace(nextUrl, { scroll: false });
    }
  }, [
    isInstantUpdatePending,
    textSettled,
    effectiveSearch,
    effectiveMinPrice,
    effectiveMaxPrice,
    urlState,
    pageForUrl,
    rawQuery,
    pathname,
    router,
  ]);

  function updateTextDraft(patch) {
    setDraft({
      urlKey: rawQuery,
      search,
      selectedCategories,
      minPrice,
      maxPrice,
      sortBy,
      page: currentPage,
      ...patch,
    });
  }

  function applyFilterUpdate(patch) {
    const next = {
      urlKey: rawQuery,
      search,
      selectedCategories,
      minPrice,
      maxPrice,
      sortBy,
      page: 1,
      ...patch,
    };
    setDraft(next);

    const nextQuery = buildCatalogSearchParams({
      search: next.search.trim(),
      selectedCategories: next.selectedCategories,
      minPrice: parsePriceParam(next.minPrice),
      maxPrice: parsePriceParam(next.maxPrice),
      sortBy: next.sortBy,
      page: next.page,
    }).toString();

    if (nextQuery !== rawQuery) {
      router.push(nextQuery ? `${pathname}?${nextQuery}` : pathname, {
        scroll: false,
      });
    }
  }

  function handleSearchChange(value) {
    updateTextDraft({ search: value });
  }

  function handleClearSearch() {
    applyFilterUpdate({ search: "", page: 1 });
  }

  function handleMinPriceChange(value) {
    updateTextDraft({ minPrice: value });
  }

  function handleMaxPriceChange(value) {
    updateTextDraft({ maxPrice: value });
  }

  function handleSwapPrices() {
    applyFilterUpdate({ minPrice: maxPrice, maxPrice: minPrice, page: 1 });
  }

  function handleClearPriceRange() {
    applyFilterUpdate({ minPrice: "", maxPrice: "", page: 1 });
  }

  function handleToggleCategory(category) {
    const nextCategories = selectedCategories.includes(category)
      ? selectedCategories.filter((cat) => cat !== category)
      : [...selectedCategories, category];
    applyFilterUpdate({ selectedCategories: nextCategories, page: 1 });
  }

  function handleSortChange(nextSort) {
    applyFilterUpdate({ sortBy: nextSort, page: 1 });
  }

  function handlePageChange(nextPage) {
    applyFilterUpdate({ page: nextPage });
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function handleClearFilters() {
    applyFilterUpdate({
      search: "",
      selectedCategories: [],
      minPrice: "",
      maxPrice: "",
      sortBy: "",
      page: 1,
    });
  }

  const invalidPriceRange = isPriceRangeInvalid(minPrice, maxPrice);
  const cleanMin = parsePriceParam(minPrice);
  const cleanMax = parsePriceParam(maxPrice);

  const activeFilterCount =
    selectedCategories.length +
    (cleanMin !== "" ? 1 : 0) +
    (cleanMax !== "" ? 1 : 0) +
    (sortBy ? 1 : 0);

  const activeChips = [];
  if (search.trim()) {
    activeChips.push({
      key: "search",
      label: `Title: "${search.trim()}"`,
      onRemove: handleClearSearch,
    });
  }
  selectedCategories.forEach((cat) => {
    activeChips.push({
      key: `cat-${cat}`,
      label: cat.replaceAll("-", " "),
      capitalize: true,
      onRemove: () => handleToggleCategory(cat),
    });
  });
  if (cleanMin !== "") {
    activeChips.push({
      key: "min",
      label: `Min: $${cleanMin}`,
      onRemove: () => applyFilterUpdate({ minPrice: "", page: 1 }),
    });
  }
  if (cleanMax !== "") {
    activeChips.push({
      key: "max",
      label: `Max: $${cleanMax}`,
      onRemove: () => applyFilterUpdate({ maxPrice: "", page: 1 }),
    });
  }
  if (sortBy && SORT_LABELS[sortBy]) {
    activeChips.push({
      key: "sort",
      label: `Sort: ${SORT_LABELS[sortBy]}`,
      onRemove: () => handleSortChange(""),
    });
  }

  const productCountLabel =
    filteredProducts.length === 1
      ? "1 product"
      : `${filteredProducts.length} products`;

  const resultsText =
    filteredProducts.length === 0
      ? "Showing 0 products"
      : `Showing ${startIndex + 1}–${startIndex + paginatedProducts.length} of ${productCountLabel}`;

  return {
    search,
    effectiveSearch,
    selectedCategories,
    minPrice,
    maxPrice,
    sortBy,
    currentPage: safePage,
    totalPages,
    filteredProducts,
    paginatedProducts,
    invalidPriceRange,
    activeFilterCount,
    activeChips,
    productCountLabel,
    resultsText,
    handleSearchChange,
    handleClearSearch,
    handleMinPriceChange,
    handleMaxPriceChange,
    handleSwapPrices,
    handleClearPriceRange,
    handleToggleCategory,
    handleSortChange,
    handlePageChange,
    handleClearFilters,
  };
}
