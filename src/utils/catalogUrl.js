import { VALID_SORTS, parsePriceValue } from "@/utils/filterProducts";

export function parsePriceParam(value) {
  const num = parsePriceValue(value);
  return num === null ? "" : String(value).trim();
}

export function parsePageParam(value) {
  if (value === null || value === undefined) return 1;
  const trimmed = String(value).trim();
  if (!/^\d+$/.test(trimmed)) return 1;
  const parsed = Number(trimmed);
  return Number.isSafeInteger(parsed) && parsed >= 1 ? parsed : 1;
}

export function parseCategoriesParam(value) {
  if (typeof value !== "string" || value.trim() === "") return [];
  const seen = new Set();
  const categories = [];

  for (const part of value.split(",")) {
    const cleaned = part.trim();
    if (cleaned && !seen.has(cleaned)) {
      seen.add(cleaned);
      categories.push(cleaned);
    }
  }

  return categories;
}

export function parseSortParam(value) {
  if (typeof value !== "string") return "";
  const cleaned = value.trim();
  return VALID_SORTS.includes(cleaned) ? cleaned : "";
}

function toUrlSearchParams(input) {
  if (!input) return new URLSearchParams();
  if (typeof input === "string") {
    return new URLSearchParams(input.startsWith("?") ? input.slice(1) : input);
  }
  if (typeof input.get === "function") {
    return input;
  }
  return new URLSearchParams(input);
}

export function parseCatalogSearchParams(searchParams) {
  const params = toUrlSearchParams(searchParams);

  const rawSearch = params.get("q");
  const search = typeof rawSearch === "string" ? rawSearch.trim() : "";
  const selectedCategories = parseCategoriesParam(params.get("categories"));
  const minPrice = parsePriceParam(params.get("min"));
  const maxPrice = parsePriceParam(params.get("max"));
  const sortBy = parseSortParam(params.get("sort"));
  const page = parsePageParam(params.get("page"));

  return {
    search,
    selectedCategories,
    minPrice,
    maxPrice,
    sortBy,
    page,
  };
}

export function buildCatalogSearchParams({
  search = "",
  selectedCategories = [],
  minPrice = "",
  maxPrice = "",
  sortBy = "",
  page = 1,
} = {}) {
  const params = new URLSearchParams();

  const cleanedSearch = typeof search === "string" ? search.trim() : "";
  if (cleanedSearch) {
    params.set("q", cleanedSearch);
  }

  const cleanedCategories = Array.isArray(selectedCategories)
    ? Array.from(
        new Set(
          selectedCategories
            .filter((cat) => typeof cat === "string")
            .map((cat) => cat.trim())
            .filter(Boolean)
        )
      )
    : [];
  if (cleanedCategories.length > 0) {
    params.set("categories", cleanedCategories.join(","));
  }

  const cleanedMin = parsePriceParam(minPrice);
  if (cleanedMin !== "") {
    params.set("min", cleanedMin);
  }

  const cleanedMax = parsePriceParam(maxPrice);
  if (cleanedMax !== "") {
    params.set("max", cleanedMax);
  }

  const cleanedSort = parseSortParam(sortBy);
  if (cleanedSort) {
    params.set("sort", cleanedSort);
  }

  const cleanedPage = parsePageParam(page);
  if (cleanedPage > 1) {
    params.set("page", String(cleanedPage));
  }

  return params;
}

export function buildCatalogUrl(pathname, state) {
  const queryString = buildCatalogSearchParams(state).toString();
  return queryString ? `${pathname}?${queryString}` : pathname;
}
