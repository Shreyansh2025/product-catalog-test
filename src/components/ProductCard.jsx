export default function ProductCard({
  product,
  onAddToCart,
  quantityInCart = 0,
}) {
  const isOutOfStock = product.stock <= 0;
  const isMaxReached = quantityInCart >= product.stock;
  const disabled = isOutOfStock || isMaxReached;

  return (
    <div className="flex flex-col border border-gray-200 rounded-lg p-4 bg-white text-gray-900">
      <img
        src={product.thumbnail}
        alt={product.title}
        className="w-full h-40 object-contain"
      />
      <h2 className="font-semibold mt-2">{product.title}</h2>
      <p className="text-sm text-gray-500 capitalize">
        {product.category.replaceAll("-", " ")}
      </p>
      <div className="flex justify-between mt-2 mb-3">
        <span className="font-medium">${product.price.toFixed(2)}</span>
        <span>⭐ {product.rating}</span>
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={() => onAddToCart(product)}
        className="mt-auto w-full py-1.5 rounded bg-gray-900 text-white text-sm font-medium hover:bg-gray-800 disabled:bg-gray-300 disabled:text-gray-600 cursor-pointer disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        {isOutOfStock
          ? "Out of stock"
          : isMaxReached
            ? "Max stock reached"
            : quantityInCart > 0
              ? `Add to Cart (${quantityInCart})`
              : "Add to Cart"}
      </button>
    </div>
  );
}
