import { describe, it, expect } from "vitest";
import { filterProducts, isPriceRangeInvalid } from "@/utils/filterProducts";

const SAMPLE_PRODUCTS = [
  {
    id: 1,
    title: "Wireless Mechanical Keyboard",
    brand: "KeyCraft",
    category: "electronics",
    tags: ["gaming", "rgb"],
    price: 120,
    rating: 4.8,
    shippingInformation: "Ships overnight",
  },
  {
    id: 2,
    title: "Ergonomic Office Mouse",
    brand: "AeroTech",
    category: "electronics",
    tags: ["wireless", "keyboard-companion"],
    price: 45,
    rating: 4.2,
    shippingInformation: "Ships in 1 week",
  },
  {
    id: 3,
    title: "Ceramic Pour-Over Coffee Maker",
    brand: "BrewHaus",
    category: "kitchen-accessories",
    tags: ["coffee", "keyboard"],
    price: 65,
    rating: 4.9,
    shippingInformation: "Ships in 1-2 business days",
  },
  {
    id: 4,
    title: "Minimalist Leather Backpack",
    brand: "KeyboardCo",
    category: "mens-bags",
    tags: ["travel", "work"],
    price: 210,
    rating: 3.7,
    shippingInformation: "Ships in 3-5 business days",
  },
  {
    id: 5,
    title: "Noise Cancelling Headphones",
    brand: "SoundPeak",
    category: "electronics",
    tags: ["audio", "bluetooth"],
    price: 350,
    rating: 4.5,
    shippingInformation: "Ships in 2 weeks",
  },
];

describe("filterProducts", () => {
  it("matches products by title", () => {
    const result = filterProducts(SAMPLE_PRODUCTS, { search: "Keyboard" });
    expect(result.map((p) => p.id)).toEqual([1]);
  });

  it("performs case-insensitive search and ignores surrounding whitespace", () => {
    const result = filterProducts(SAMPLE_PRODUCTS, {
      search: "   cOfFeE mAkEr   ",
    });
    expect(result.map((p) => p.id)).toEqual([3]);
  });

  it("does NOT match brand-only or tag-only values", () => {
    // "KeyboardCo" is a brand on id:4 and "keyboard" is a tag on id:3,
    // while "keyboard-companion" is a tag on id:2. Only id:1 has "Keyboard" in title.
    const keyboardResults = filterProducts(SAMPLE_PRODUCTS, {
      search: "keyboard",
    });
    expect(keyboardResults.map((p) => p.id)).toEqual([1]);

    // Brand-only search
    expect(filterProducts(SAMPLE_PRODUCTS, { search: "SoundPeak" })).toEqual(
      []
    );
    // Tag-only search
    expect(filterProducts(SAMPLE_PRODUCTS, { search: "bluetooth" })).toEqual(
      []
    );
  });

  it("returns all products matching other filters when search is empty or whitespace", () => {
    const result = filterProducts(SAMPLE_PRODUCTS, {
      search: "   ",
      selectedCategories: ["kitchen-accessories"],
    });
    expect(result.map((p) => p.id)).toEqual([3]);
  });

  it("filters by multiple selected categories", () => {
    const result = filterProducts(SAMPLE_PRODUCTS, {
      selectedCategories: ["kitchen-accessories", "mens-bags"],
    });
    expect(result.map((p) => p.id)).toEqual([3, 4]);
  });

  it("filters by inclusive minimum price", () => {
    const result = filterProducts(SAMPLE_PRODUCTS, { minPrice: "120" });
    expect(result.map((p) => p.id)).toEqual([1, 4, 5]);
  });

  it("filters by inclusive maximum price", () => {
    const result = filterProducts(SAMPLE_PRODUCTS, { maxPrice: "120" });
    expect(result.map((p) => p.id)).toEqual([1, 2, 3]);
  });

  it("handles minimum price greater than maximum price safely", () => {
    expect(isPriceRangeInvalid("200", "50")).toBe(true);
    expect(isPriceRangeInvalid("50", "200")).toBe(false);
    expect(isPriceRangeInvalid("100", "100")).toBe(false);

    const result = filterProducts(SAMPLE_PRODUCTS, {
      minPrice: "200",
      maxPrice: "50",
    });
    expect(result).toEqual([]);
  });

  it("combines search, multiple categories, price range, and sorting together", () => {
    const result = filterProducts(SAMPLE_PRODUCTS, {
      search: "e",
      selectedCategories: ["electronics", "mens-bags"],
      minPrice: "50",
      maxPrice: "350",
      sortBy: "price-desc",
    });
    expect(result.map((p) => p.id)).toEqual([5, 4, 1]);
  });

  it("returns empty array for no-results scenario", () => {
    const result = filterProducts(SAMPLE_PRODUCTS, {
      search: "nonexistent product xyz",
    });
    expect(result).toEqual([]);
  });

  it("sorts by price ascending", () => {
    const result = filterProducts(SAMPLE_PRODUCTS, { sortBy: "price-asc" });
    expect(result.map((p) => p.price)).toEqual([45, 65, 120, 210, 350]);
  });

  it("sorts by price descending", () => {
    const result = filterProducts(SAMPLE_PRODUCTS, { sortBy: "price-desc" });
    expect(result.map((p) => p.price)).toEqual([350, 210, 120, 65, 45]);
  });

  it("sorts by rating ascending", () => {
    const result = filterProducts(SAMPLE_PRODUCTS, { sortBy: "rating-asc" });
    expect(result.map((p) => p.rating)).toEqual([3.7, 4.2, 4.5, 4.8, 4.9]);
  });

  it("sorts by rating descending", () => {
    const result = filterProducts(SAMPLE_PRODUCTS, { sortBy: "rating-desc" });
    expect(result.map((p) => p.rating)).toEqual([4.9, 4.8, 4.5, 4.2, 3.7]);
  });

  it("sorts by fastest delivery", () => {
    const result = filterProducts(SAMPLE_PRODUCTS, { sortBy: "fastest" });
    expect(result.map((p) => p.id)).toEqual([1, 3, 4, 2, 5]);
  });

  it("does not mutate the original products array", () => {
    const original = SAMPLE_PRODUCTS.map((p) => ({ ...p }));
    const snapshot = JSON.stringify(original);

    const sorted = filterProducts(original, { sortBy: "price-asc" });
    expect(sorted).not.toBe(original);
    expect(JSON.stringify(original)).toBe(snapshot);
    expect(original.map((p) => p.id)).toEqual([1, 2, 3, 4, 5]);
  });

  it("handles non-array product input safely", () => {
    expect(filterProducts(null)).toEqual([]);
    expect(filterProducts(undefined)).toEqual([]);
  });
});
