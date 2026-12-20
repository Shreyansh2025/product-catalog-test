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
    <header className="sticky top-0 z-30 w-full bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 sm:py-3 flex flex-wrap md:flex-nowrap items-center justify-between gap-2.5 md:gap-6">
        <button
          type="button"
          onClick={onResetCatalog}
          aria-label="CatalogCore home, reset catalog view"
          className="inline-flex items-center gap-2.5 text-left rounded-lg cursor-pointer shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/35 dark:focus-visible:ring-blue-400/40"
        >
          <span className="w-9 h-9 rounded-xl bg-blue-600 dark:bg-blue-500 text-white flex items-center justify-center shadow-xs group-hover:bg-blue-700 dark:group-hover:bg-blue-400 transition-colors shrink-0">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-5 h-5"
              aria-hidden="true"
            >
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
              <path d="M14 17.5h7" />
              <path d="M17.5 14v7" />
            </svg>
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-heading text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              Catalog<span className="text-blue-600 dark:text-blue-400">Core</span>
            </span>
            <span className="hidden sm:block text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Product Catalog
            </span>
          </span>
        </button>

        <div className="order-3 md:order-2 w-full md:flex-1 md:max-w-xl">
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
            className="inline-flex items-center justify-center gap-2 h-10 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-sm font-semibold cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/35 focus-visible:border-blue-600 dark:focus-visible:ring-blue-400/40 dark:focus-visible:border-blue-400"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0"
              aria-hidden="true"
            >
              <circle cx="8" cy="21" r="1" />
              <circle cx="19" cy="21" r="1" />
              <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
            </svg>
            <span>Cart</span>
            <span
              className={`inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full text-xs font-bold ${
                cartItemCount > 0
                  ? "bg-blue-600 text-white dark:bg-blue-500"
                  : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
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
