export function Footer() {
  return (
    <footer className="mt-12 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-sm">
          <div>
            <h2 className="font-heading text-base font-bold text-slate-900 dark:text-white">
              Catalog<span className="text-blue-600 dark:text-blue-400">Core</span>
            </h2>
            <p className="mt-2 leading-relaxed">
              Browse, search by title, filter by category and price, and manage
              a persistent shopping cart with live stock validation.
            </p>
          </div>

          <div>
            <h3 className="font-heading text-sm font-semibold text-slate-900 dark:text-white">
              Store Highlights
            </h3>
            <ul className="mt-2 space-y-1.5">
              <li>Debounced title search, category &amp; price filters</li>
              <li>Shareable URL state with browser history support</li>
              <li>10% off orders $500+ with code SAVE10</li>
            </ul>
          </div>

          <nav aria-label="Footer navigation">
            <h3 className="font-heading text-sm font-semibold text-slate-900 dark:text-white">
              Links
            </h3>
            <ul className="mt-2 space-y-1.5">
              <li>
                <a
                  href="#top"
                  className="hover:text-blue-600 dark:hover:text-blue-400 hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/35"
                >
                  Back to top
                </a>
              </li>
              <li>
                <a
                  href="https://dummyjson.com/docs/products"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-600 dark:hover:text-blue-400 hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/35"
                >
                  DummyJSON Products API
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <p>© 2026 CatalogCore. Built with Next.js and Tailwind CSS.</p>
          <strong className="text-slate-700 dark:text-slate-300">
            Shreyansh Surana
          </strong>
          <p>Use code SAVE10 for 10% off orders $500+</p>
        </div>
      </div>
    </footer>
  );
}
