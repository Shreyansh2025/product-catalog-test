export function SearchBar({ value, onChange }) {
  return (
    <div className="relative w-full">
      <label htmlFor="product-search" className="sr-only">
        Search products
      </label>

      {/* Magnifying glass icon on the left */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400 dark:text-zinc-500"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.3-4.3" />
      </svg>

      <input
        id="product-search"
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search products..."
        className="w-full border border-stone-300 dark:border-zinc-700 rounded-lg pl-10 pr-9 py-2 bg-stone-50 focus:bg-white dark:bg-zinc-950 dark:focus:bg-zinc-950 text-sm text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-900/20 focus:border-zinc-900 dark:focus:ring-zinc-100/25 dark:focus:border-zinc-400"
      />

      {/* Clear button shown only when the input has text */}
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center rounded text-stone-400 dark:text-zinc-500 hover:text-stone-700 dark:hover:text-zinc-200 hover:bg-stone-200/70 dark:hover:bg-zinc-800 cursor-pointer focus:outline-none focus:ring-2 focus:ring-zinc-900/20 dark:focus:ring-zinc-100/25"
        >
          ×
        </button>
      )}
    </div>
  );
}
