

export default function ProductCard({ product }) {
  return (
    <div className="border border-gray-200 rounded-lg p-4 bg-white text-gray-900">
      <img
        src={product.thumbnail}
        alt={product.title}
        className="w-full h-40 object-contain"
      />
      <h2 className="font-semibold mt-2">{product.title}</h2>
      <p className="text-sm text-gray-500">{product.category}</p>
      <div className="flex justify-between mt-2">
        <span>${product.price}</span>
        <span>⭐ {product.rating}</span>
      </div>
    </div>
  );
}