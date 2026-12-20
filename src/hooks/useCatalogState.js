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

export function useCatalogState({ products, loading, error }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const rawQueryString = searchParams.toString();

  const urlState = useMemo(
    () => parseCatalogSearchParams(rawQueryString),
    [rawQueryString]
  );

  const urlInputKey = `${urlState.search}\0${urlState.minPrice}\0${urlState.maxPrice}`;

  const [inputDraft, setInputDraft] = useState(() => ({
    key: urlInputKey,
    search: urlState.search,
    minPrice: urlState.minPrice,
    maxPrice: urlState.maxPrice,
  }));

  const isUsingDraft = inputDraft.key === urlInputKey;
  const search = isUsingDraft ? inputDraft.search : urlState.search;
  const minPrice = isUsingDraft ? inputDraft.minPrice : urlState.minPrice;
  const maxPrice = isUsingDraft ? inputDraft.maxPrice : urlState.maxPrice;

  const debouncedSearch = useDebounce(search, 300);
  const debouncedMinPrice = useDebounce(minPrice, 300);
  const debouncedMaxPrice = useDebounce(maxPrice, 300);

  const isSearchDirty = isUsingDraft && search !== urlState.search;
  const isMinDirty = isUsingDraft && minPrice !== urlState.minPrice;
  const isMaxDirty = isUsingDraft && maxPrice !== urlState.maxPrice;

  const effectiveSearch = isSearchDirty ? debouncedSearch : urlState.search;
  const effectiveMinPrice = isMinDirty ? debouncedMinPrice : urlState.minPrice;
  const effectiveMaxPrice = isMaxDirty ? debouncedMaxPrice : urlState.maxPrice;

  const { selectedCategories, sortBy, page: currentPage } = urlState;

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
    if (!debouncedInputsSettled) return;

    const textFiltersChanged =
      targetSearch !== urlState.search ||
      targetMinPrice !== urlState.minPrice ||
      targetMaxPrice !== urlState.maxPrice;

    const nextState = {
      search: targetSearch,
      selectedCategories,
      minPrice: targetMinPrice,
      maxPrice: targetMaxPrice,
      sortBy,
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
    debouncedInputsSettled,
    targetSearch,
    targetMinPrice,
    targetMaxPrice,
    urlState.search,
    urlState.minPrice,
    urlState.maxPrice,
    selectedCategories,
    sortBy,
    pageForUrl,
    rawQueryString,
    pathname,
    router,
  ]);

  const navigateWithPatch = useCallback(
    (patch, { replace = false } = {}) => {
      const nextState = {
        search: search.trim(),
        selectedCategories,
        minPrice: parsePriceParam(minPrice),
        maxPrice: parsePriceParam(maxPrice),
        sortBy,
        page: 1,
        ...patch,
      };
      const nextUrl = buildCatalogUrl(pathname, nextState);
      const nextQuery = buildCatalogSearchParams(nextState).toString();
      if (nextQuery === rawQueryString) return;

      if (replace) {
        router.replace(nextUrl, { scroll: false });
      } else {
        router.push(nextUrl, { scroll: false });
      }
    },
    [
      search,
      selectedCategories,
      minPrice,
      maxPrice,
      sortBy,
      pathname,
      rawQueryString,
      router,
    ]
  );

  const handleSearchChange = useCallback(
    (value) => {
      setInputDraft({
        key: urlInputKey,
        search: value,
        minPrice,
        maxPrice,
      });
    },
    [urlInputKey, minPrice, maxPrice]
  );

  const handleClearSearch = useCallback(() => {
    setInputDraft({
      key: urlInputKey,
      search: "",
      minPrice,
      maxPrice,
    });
    navigateWithPatch({ search: "", page: 1 });
  }, [urlInputKey, minPrice, maxPrice, navigateWithPatch]);

  const handleMinPriceChange = useCallback(
    (value) => {
      setInputDraft({
        key: urlInputKey,
        search,
        minPrice: value,
        maxPrice,
      });
    },
    [urlInputKey, search, maxPrice]
  );

  const handleMaxPriceChange = useCallback(
    (value) => {
      setInputDraft({
        key: urlInputKey,
        search,
        minPrice,
        maxPrice: value,
      });
    },
    [urlInputKey, search, minPrice]
  );

  const handleClearMinPrice = useCallback(() => {
    setInputDraft({
      key: urlInputKey,
      search,
      minPrice: "",
      maxPrice,
    });
    navigateWithPatch({ minPrice: "", page: 1 });
  }, [urlInputKey, search, maxPrice, navigateWithPatch]);

  const handleClearMaxPrice = useCallback(() => {
    setInputDraft({
      key: urlInputKey,
      search,
      minPrice,
      maxPrice: "",
    });
    navigateWithPatch({ maxPrice: "", page: 1 });
  }, [urlInputKey, search, minPrice, navigateWithPatch]);

  const handleSwapPrices = useCallback(() => {
    setInputDraft({
      key: urlInputKey,
      search,
      minPrice: maxPrice,
      maxPrice: minPrice,
    });
    navigateWithPatch({
      minPrice: parsePriceParam(maxPrice),
      maxPrice: parsePriceParam(minPrice),
      page: 1,
    });
  }, [urlInputKey, search, minPrice, maxPrice, navigateWithPatch]);

  const handleClearPriceRange = useCallback(() => {
    setInputDraft({
      key: urlInputKey,
      search,
      minPrice: "",
      maxPrice: "",
    });
    navigateWithPatch({ minPrice: "", maxPrice: "", page: 1 });
  }, [urlInputKey, search, navigateWithPatch]);

  const handleToggleCategory = useCallback(
    (category) => {
      const nextCategories = selectedCategories.includes(category)
        ? selectedCategories.filter((cat) => cat !== category)
        : [...selectedCategories, category];
      navigateWithPatch({ selectedCategories: nextCategories, page: 1 });
    },
    [selectedCategories, navigateWithPatch]
  );

  const handleSortChange = useCallback(
    (nextSort) => {
      navigateWithPatch({ sortBy: nextSort, page: 1 });
    },
    [navigateWithPatch]
  );

  const handlePageChange = useCallback(
    (nextPage) => {
      navigateWithPatch({ page: nextPage });
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [navigateWithPatch]
  );

  const handleClearFilters = useCallback(() => {
    setInputDraft({
      key: urlInputKey,
      search: "",
      minPrice: "",
      maxPrice: "",
    });
    if (rawQueryString !== "") {
      router.push(pathname, { scroll: false });
    }
  }, [urlInputKey, rawQueryString, pathname, router]);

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
