export function Footer() {
  return (
    <footer className="mt-12 border-t border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-600 dark:text-zinc-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-sm">
          <div>
            <h2 className="text-base font-semibold text-stone-900 dark:text-zinc-100">
              Product Catalog
            </h2>
            <p className="mt-2 leading-relaxed">
              Browse, search, filter, and sort products with live stock limits
              and a persistent shopping cart.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-stone-900 dark:text-zinc-100">
              Store Highlights
            </h3>
            <ul className="mt-2 space-y-1.5">
              <li>Debounced search, category, and price filters</li>
              <li>Live stock tracking and persistent cart</li>
              <li>10% off orders $500+ with code SAVE10</li>
            </ul>
          </div>

          <nav aria-label="Footer navigation">
            <h3 className="text-sm font-semibold text-stone-900 dark:text-zinc-100">
              Links
            </h3>
            <ul className="mt-2 space-y-1.5">
              <li>
                <a
                  href="#top"
                  className="hover:text-stone-900 dark:hover:text-zinc-100 hover:underline focus:outline-none focus:ring-2 focus:ring-zinc-900/20 dark:focus:ring-zinc-100/25 rounded"
                >
                  Back to top
                </a>
              </li>
              <li>
                <a
                  href="https://dummyjson.com/docs/products"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-stone-900 dark:hover:text-zinc-100 hover:underline focus:outline-none focus:ring-2 focus:ring-zinc-900/20 dark:focus:ring-zinc-100/25 rounded"
                >
                  DummyJSON Products API
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-8 pt-6 border-t border-stone-200 dark:border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-stone-500 dark:text-zinc-500">
          <p>© 2026 Product Catalog. Built with Next.js and Tailwind CSS.</p>
          <strong>Shreyansh Surana</strong>
          <p>Use code SAVE10 for 10% off orders $500+</p>
        </div>
      </div>
    </footer>
  );
}
