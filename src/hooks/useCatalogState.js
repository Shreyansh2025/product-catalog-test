import { useState, useMemo, useEffect, useCallback } from "react";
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
  buildCatalogUrl,
} from "@/utils/catalogUrl";

export const ITEMS_PER_PAGE = 12;

function arraysEqual(a, b) {
  if (a === b) return true;
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

export function useCatalogState({ products, loading, error }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const rawQueryString = searchParams.toString();

  const urlState = useMemo(
    () => parseCatalogSearchParams(rawQueryString),
    [rawQueryString]
  );

  // Optimistic draft keyed to the current URL query string:
  // - Gives 0ms instant UI updates while router.push() transitions
  // - Automatically snaps back to URL truth on browser Back/Forward without setState in useEffect
  const [draft, setDraft] = useState(() => ({
    urlKey: rawQueryString,
    search: urlState.search,
    selectedCategories: urlState.selectedCategories,
    minPrice: urlState.minPrice,
    maxPrice: urlState.maxPrice,
    sortBy: urlState.sortBy,
    page: urlState.page,
  }));

  const isDraftActive = draft.urlKey === rawQueryString;
  const search = isDraftActive ? draft.search : urlState.search;
  const selectedCategories = isDraftActive
    ? draft.selectedCategories
    : urlState.selectedCategories;
  const minPrice = isDraftActive ? draft.minPrice : urlState.minPrice;
  const maxPrice = isDraftActive ? draft.maxPrice : urlState.maxPrice;
  const sortBy = isDraftActive ? draft.sortBy : urlState.sortBy;
  const currentPage = isDraftActive ? draft.page : urlState.page;

  const debouncedSearch = useDebounce(search, 300);
  const debouncedMinPrice = useDebounce(minPrice, 300);
  const debouncedMaxPrice = useDebounce(maxPrice, 300);

  const isSearchDirty = isDraftActive && search !== urlState.search;
  const isMinDirty = isDraftActive && minPrice !== urlState.minPrice;
  const isMaxDirty = isDraftActive && maxPrice !== urlState.maxPrice;
  const isInstantNavInFlight =
    isDraftActive &&
    (!arraysEqual(selectedCategories, urlState.selectedCategories) ||
      sortBy !== urlState.sortBy ||
      currentPage !== urlState.page);

  const effectiveSearch = isSearchDirty ? debouncedSearch : urlState.search;
  const effectiveMinPrice = isMinDirty ? debouncedMinPrice : urlState.minPrice;
  const effectiveMaxPrice = isMaxDirty ? debouncedMaxPrice : urlState.maxPrice;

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
  const paginatedProducts = useMemo(
    () => filteredProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE),
    [filteredProducts, startIndex]
  );

  // Preserve requested URL page while products are loading or failed to load
  const pageForUrl = loading || error ? currentPage : safePage;

  const targetSearch = isSearchDirty ? debouncedSearch.trim() : urlState.search;
  const targetMinPrice = isMinDirty
    ? parsePriceParam(debouncedMinPrice)
    : urlState.minPrice;
  const targetMaxPrice = isMaxDirty
    ? parsePriceParam(debouncedMaxPrice)
    : urlState.maxPrice;

  const debouncedInputsSettled =
    (!isSearchDirty || debouncedSearch === search) &&
    (!isMinDirty || debouncedMinPrice === minPrice) &&
    (!isMaxDirty || debouncedMaxPrice === maxPrice);

  useEffect(() => {
    if (isInstantNavInFlight || !debouncedInputsSettled) return;

    const textFiltersChanged =
      targetSearch !== urlState.search ||
      targetMinPrice !== urlState.minPrice ||
      targetMaxPrice !== urlState.maxPrice;

    const nextState = {
      search: targetSearch,
      selectedCategories: urlState.selectedCategories,
      minPrice: targetMinPrice,
      maxPrice: targetMaxPrice,
      sortBy: urlState.sortBy,
      page: textFiltersChanged ? 1 : pageForUrl,
    };

    const nextQuery = buildCatalogSearchParams(nextState).toString();
    if (nextQuery === rawQueryString) return;

    const nextUrl = nextQuery ? `${pathname}?${nextQuery}` : pathname;
    if (textFiltersChanged) {
      router.push(nextUrl, { scroll: false });
    } else {
      // Silently normalize invalid or out-of-range query params without adding history entries
      router.replace(nextUrl, { scroll: false });
    }
  }, [
    isInstantNavInFlight,
    debouncedInputsSettled,
    targetSearch,
    targetMinPrice,
    targetMaxPrice,
    urlState.search,
    urlState.selectedCategories,
    urlState.minPrice,
    urlState.maxPrice,
    urlState.sortBy,
    pageForUrl,
    rawQueryString,
    pathname,
    router,
  ]);

  const commitInstantPatch = useCallback(
    (patch, { replace = false } = {}) => {
      const nextDraft = {
        urlKey: rawQueryString,
        search,
        selectedCategories,
        minPrice,
        maxPrice,
        sortBy,
        page: 1,
        ...patch,
      };
      setDraft(nextDraft);

      const nextUrlState = {
        search: nextDraft.search.trim(),
        selectedCategories: nextDraft.selectedCategories,
        minPrice: parsePriceParam(nextDraft.minPrice),
        maxPrice: parsePriceParam(nextDraft.maxPrice),
        sortBy: nextDraft.sortBy,
        page: nextDraft.page,
      };

      const nextQuery = buildCatalogSearchParams(nextUrlState).toString();
      if (nextQuery === rawQueryString) return;

      const nextUrl = buildCatalogUrl(pathname, nextUrlState);
      if (replace) {
        router.replace(nextUrl, { scroll: false });
      } else {
        router.push(nextUrl, { scroll: false });
      }
    },
    [
      rawQueryString,
      search,
      selectedCategories,
      minPrice,
      maxPrice,
      sortBy,
      pathname,
      router,
    ]
  );

  const updateTextDraft = useCallback(
    (patch) => {
      setDraft({
        urlKey: rawQueryString,
        search,
        selectedCategories,
        minPrice,
        maxPrice,
        sortBy,
        page: currentPage,
        ...patch,
      });
    },
    [
      rawQueryString,
      search,
      selectedCategories,
      minPrice,
      maxPrice,
      sortBy,
      currentPage,
    ]
  );

  const handleSearchChange = useCallback(
    (value) => updateTextDraft({ search: value }),
    [updateTextDraft]
  );

  const handleClearSearch = useCallback(
    () => commitInstantPatch({ search: "", page: 1 }),
    [commitInstantPatch]
  );

  const handleMinPriceChange = useCallback(
    (value) => updateTextDraft({ minPrice: value }),
    [updateTextDraft]
  );

  const handleMaxPriceChange = useCallback(
    (value) => updateTextDraft({ maxPrice: value }),
    [updateTextDraft]
  );

  const handleClearMinPrice = useCallback(
    () => commitInstantPatch({ minPrice: "", page: 1 }),
    [commitInstantPatch]
  );

  const handleClearMaxPrice = useCallback(
    () => commitInstantPatch({ maxPrice: "", page: 1 }),
    [commitInstantPatch]
  );

  const handleSwapPrices = useCallback(
    () =>
      commitInstantPatch({
        minPrice: maxPrice,
        maxPrice: minPrice,
        page: 1,
      }),
    [commitInstantPatch, minPrice, maxPrice]
  );

  const handleClearPriceRange = useCallback(
    () => commitInstantPatch({ minPrice: "", maxPrice: "", page: 1 }),
    [commitInstantPatch]
  );

  const handleToggleCategory = useCallback(
    (category) => {
      const nextCategories = selectedCategories.includes(category)
        ? selectedCategories.filter((cat) => cat !== category)
        : [...selectedCategories, category];
      commitInstantPatch({ selectedCategories: nextCategories, page: 1 });
    },
    [selectedCategories, commitInstantPatch]
  );

  const handleSortChange = useCallback(
    (nextSort) => commitInstantPatch({ sortBy: nextSort, page: 1 }),
    [commitInstantPatch]
  );

  const handlePageChange = useCallback(
    (nextPage) => {
      commitInstantPatch({ page: nextPage });
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [commitInstantPatch]
  );

  const handleClearFilters = useCallback(() => {
    commitInstantPatch({
      search: "",
      selectedCategories: [],
      minPrice: "",
      maxPrice: "",
      sortBy: "",
      page: 1,
    });
  }, [commitInstantPatch]);

  const invalidPriceRange = isPriceRangeInvalid(minPrice, maxPrice);

  const activeFilterCount =
    selectedCategories.length +
    (parsePriceParam(minPrice) !== "" ? 1 : 0) +
    (parsePriceParam(maxPrice) !== "" ? 1 : 0) +
    (sortBy ? 1 : 0);

  const activeChips = useMemo(() => {
    const chips = [];

    if (search.trim()) {
      chips.push({
        key: "search",
        label: `Title: "${search.trim()}"`,
        onRemove: handleClearSearch,
      });
    }

    selectedCategories.forEach((cat) => {
      chips.push({
        key: `cat-${cat}`,
        label: cat.replaceAll("-", " "),
        capitalize: true,
        onRemove: () => handleToggleCategory(cat),
      });
    });

    const cleanMin = parsePriceParam(minPrice);
    if (cleanMin !== "") {
      chips.push({
        key: "min",
        label: `Min: $${cleanMin}`,
        onRemove: handleClearMinPrice,
      });
    }

    const cleanMax = parsePriceParam(maxPrice);
    if (cleanMax !== "") {
      chips.push({
        key: "max",
        label: `Max: $${cleanMax}`,
        onRemove: handleClearMaxPrice,
      });
    }

    if (sortBy && SORT_LABELS[sortBy]) {
      chips.push({
        key: "sort",
        label: `Sort: ${SORT_LABELS[sortBy]}`,
        onRemove: () => handleSortChange(""),
      });
    }

    return chips;
  }, [
    search,
    selectedCategories,
    minPrice,
    maxPrice,
    sortBy,
    handleClearSearch,
    handleToggleCategory,
    handleClearMinPrice,
    handleClearMaxPrice,
    handleSortChange,
  ]);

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
