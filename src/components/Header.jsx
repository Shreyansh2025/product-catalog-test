import { SearchBar } from "@/components/SearchBar";
import { ThemeToggle } from "@/components/ThemeToggle";

export function Header({
  search,
  onSearchChange,
  onClearSearch,
  cartItemCount,
  onOpenCart,
  onResetCatalog,
}) {
  const cartAriaLabel =
    cartItemCount === 1
      ? "Open shopping cart, 1 item"
      : `Open shopping cart, ${cartItemCount} items`;

  return (
    <header className="sticky top-0 z-30 w-full bg-white/95 dark:bg-zinc-950/95 backdrop-blur-sm border-b border-stone-200 dark:border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap md:flex-nowrap items-center justify-between gap-2.5 md:gap-6">
        <button
          type="button"
          onClick={onResetCatalog}
          aria-label="Product Catalog home, reset catalog view"
          className="text-base sm:text-lg font-semibold tracking-tight text-stone-900 dark:text-zinc-100 hover:opacity-80 cursor-pointer shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/20 dark:focus-visible:ring-zinc-100/25"
        >
          Product Catalog
        </button>

        <div className="order-3 md:order-2 w-full md:flex-1 md:max-w-lg">
          <SearchBar
            value={search}
            onChange={onSearchChange}
            onClear={onClearSearch}
          />
        </div>

        <div className="order-2 md:order-3 flex items-center gap-2 shrink-0">
          <ThemeToggle />
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={cartAriaLabel}
            className="inline-flex items-center justify-center gap-2 h-9 px-3 rounded-md border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 hover:bg-stone-100 dark:hover:bg-zinc-800 text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/20 dark:focus-visible:ring-zinc-100/25"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4 h-4 text-stone-600 dark:text-zinc-400 shrink-0"
              aria-hidden="true"
            >
              <circle cx="8" cy="21" r="1" />
              <circle cx="19" cy="21" r="1" />
              <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
            </svg>
            <span>Cart</span>
            <span
              className={`inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full text-xs font-medium ${
                cartItemCount > 0
                  ? "bg-stone-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                  : "bg-stone-100 text-stone-600 dark:bg-zinc-800 dark:text-zinc-400"
              }`}
            >
              {cartItemCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
