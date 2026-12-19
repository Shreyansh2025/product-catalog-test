export function filterProducts(
  products,
  { search = "", selectedCategories = [], minPrice = "", maxPrice = "", sortBy = "" } = {}
) {
  let result = [...products];
  const query = search.trim().toLowerCase();

  if (query) {
    result = result.filter((product) => {
      const inTitle = product.title.toLowerCase().includes(query);
      const inBrand = product.brand
        ? product.brand.toLowerCase().includes(query)
        : false;
      const inTags = Array.isArray(product.tags)
        ? product.tags.some((tag) => tag.toLowerCase().includes(query))
        : false;
      return inTitle || inBrand || inTags;
    });
  }

  if (selectedCategories.length > 0) {
    result = result.filter((product) =>
      selectedCategories.includes(product.category)
    );
  }

  if (String(minPrice).trim() !== "") {
    const min = Number(minPrice);
    if (!Number.isNaN(min)) {
      result = result.filter((product) => product.price >= min);
    }
  }

  if (String(maxPrice).trim() !== "") {
    const max = Number(maxPrice);
    if (!Number.isNaN(max)) {
      result = result.filter((product) => product.price <= max);
    }
  }

  if (sortBy === "price-asc") {
    result.sort((a, b) => a.price - b.price);
  } else if (sortBy === "price-desc") {
    result.sort((a, b) => b.price - a.price);
  } else if (sortBy === "rating-desc") {
    result.sort((a, b) => b.rating - a.rating);
  }

  return result;
}
