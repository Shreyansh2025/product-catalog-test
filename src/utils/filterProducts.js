export const SORT_OPTIONS = [
  { value: "", label: "Default" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating-desc", label: "Rating: High to Low" },
  { value: "rating-asc", label: "Rating: Low to High" },
  { value: "fastest", label: "Fastest Delivery" },
];

export const VALID_SORTS = SORT_OPTIONS.map((option) => option.value).filter(
  Boolean
);

export const SORT_LABELS = Object.fromEntries(
  SORT_OPTIONS.filter((option) => option.value).map((option) => [
    option.value,
    option.label,
  ])
);

function getShippingDays(text) {
  if (typeof text !== "string") return 999;
  const normalized = text.trim().toLowerCase();

  if (normalized === "ships overnight") return 1;
  if (normalized === "ships in 1-2 business days") return 2;
  if (normalized === "ships in 3-5 business days") return 3;
  if (normalized === "ships in 1 week") return 4;
  if (normalized === "ships in 2 weeks") return 5;
  if (normalized === "ships in 1 month") return 6;
  return 999;
}

export function parsePriceValue(value) {
  if (value === null || value === undefined) return null;
  const trimmed = String(value).trim();
  if (trimmed === "") return null;

  const num = Number(trimmed);
  if (!Number.isFinite(num) || num < 0) return null;
  return num;
}

export function isPriceRangeInvalid(minPrice, maxPrice) {
  const min = parsePriceValue(minPrice);
  const max = parsePriceValue(maxPrice);
  return min !== null && max !== null && min > max;
}

export function filterProducts(
  products,
  {
    search = "",
    selectedCategories = [],
    minPrice = "",
    maxPrice = "",
    sortBy = "",
  } = {}
) {
  if (!Array.isArray(products)) return [];

  const min = parsePriceValue(minPrice);
  const max = parsePriceValue(maxPrice);

  if (min !== null && max !== null && min > max) {
    return [];
  }

  const query = typeof search === "string" ? search.trim().toLowerCase() : "";
  const categorySet =
    Array.isArray(selectedCategories) && selectedCategories.length > 0
      ? new Set(
          selectedCategories
            .filter((cat) => typeof cat === "string")
            .map((cat) => cat.trim())
            .filter(Boolean)
        )
      : null;

  let result = products.filter((product) => {
    if (!product || typeof product !== "object") return false;

    if (query) {
      const title =
        typeof product.title === "string" ? product.title.toLowerCase() : "";
      if (!title.includes(query)) return false;
    }

    if (categorySet && categorySet.size > 0) {
      if (!categorySet.has(product.category)) return false;
    }

    const price = Number(product.price);
    if (min !== null && (!Number.isFinite(price) || price < min)) {
      return false;
    }
    if (max !== null && (!Number.isFinite(price) || price > max)) {
      return false;
    }

    return true;
  });

  if (sortBy === "price-asc") {
    result = [...result].sort(
      (a, b) => Number(a.price ?? 0) - Number(b.price ?? 0)
    );
  } else if (sortBy === "price-desc") {
    result = [...result].sort(
      (a, b) => Number(b.price ?? 0) - Number(a.price ?? 0)
    );
  } else if (sortBy === "rating-desc") {
    result = [...result].sort(
      (a, b) => Number(b.rating ?? 0) - Number(a.rating ?? 0)
    );
  } else if (sortBy === "rating-asc") {
    result = [...result].sort(
      (a, b) => Number(a.rating ?? 0) - Number(b.rating ?? 0)
    );
  } else if (sortBy === "fastest") {
    result = [...result].sort(
      (a, b) =>
        getShippingDays(a.shippingInformation) -
        getShippingDays(b.shippingInformation)
    );
  }

  return result;
}
