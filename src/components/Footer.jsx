export function Footer() {
  return (
    <footer className="mt-12 border-t border-stone-200 dark:border-zinc-800 text-stone-500 dark:text-zinc-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
        <p>Product Catalog · Built with Next.js &amp; Tailwind CSS</p>
        <nav aria-label="Footer navigation" className="flex items-center gap-4">
          <a
            href="#top"
            className="hover:text-stone-900 dark:hover:text-zinc-100 hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/20 dark:focus-visible:ring-zinc-100/25"
          >
            Back to top
          </a>
          <a
            href="https://dummyjson.com/docs/products"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-stone-900 dark:hover:text-zinc-100 hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/20 dark:focus-visible:ring-zinc-100/25"
          >
            DummyJSON API
          </a>
        </nav>
      </div>
    </footer>
  );
}
