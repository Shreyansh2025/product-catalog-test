export function SearchBar({ value, onChange }) {
  return (
    <div>
      <label htmlFor="product-search" className="sr-only">
        Search products
      </label>
      <input
        id="product-search"
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search products..."
        className="w-full max-w-md border border-stone-300 dark:border-zinc-700 rounded-lg px-4 py-2 bg-stone-50 focus:bg-white dark:bg-zinc-950 dark:focus:bg-zinc-950 text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-900/20 focus:border-zinc-900 dark:focus:ring-zinc-100/25 dark:focus:border-zinc-400"
      />
    </div>
  );
}