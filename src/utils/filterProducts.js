export function filterProducts(products, { search = "" } = {}) {
  const query = search.trim().toLowerCase();
  if (!query) return products;

  return products.filter((product) =>
    product.title.toLowerCase().includes(query)
  );
}
