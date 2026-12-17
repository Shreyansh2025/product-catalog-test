# Product Catalog

A responsive product catalog built with Next.js (App Router, JavaScript) and Tailwind CSS using the [DummyJSON Products API](https://dummyjson.com/products?limit=100).

## Features

- Responsive product grid displaying image, title, category, price, rating, and stock-aware **Add to Cart** controls
- Debounced title search (300ms)
- Multi-select category filtering, min/max price range filtering, and sorting (price low-to-high, price high-to-low, rating high-to-low)
- URL query parameter sync (`q`, `categories`, `min`, `max`, `sort`) so refreshing or sharing a link restores the exact view
- Persistent shopping cart drawer (`localStorage`) with quantity bounds (`1` to `product.stock`), item removal, subtotal, discount, and final total
- `SAVE10` coupon rule (10% off on subtotals of `$500` or more, automatically removed with a notice if the subtotal drops below `$500`)
- Loading, error (with retry), and empty ("No products found") states, plus basic keyboard/accessibility support (`Escape` to close drawer, labels, ARIA attributes, visible focus rings)

## Running Locally

### Prerequisites
- Node.js 18+ (tested with Node.js 24)
- npm

### Setup & Run
```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Other Commands
```bash
npm run lint   # Run ESLint
npm run build  # Create a production build
npm run start  # Start the production server
```

## Folder Structure

```text
src/
├── app/
│   ├── globals.css          # Tailwind CSS v4 import and theme variables
│   ├── layout.js            # Root layout, fonts, and page metadata
│   └── page.js              # Page composition, URL state sync, and Suspense boundary
├── components/
│   ├── CartDrawer.jsx       # Slide-over cart UI, quantity controls, coupon form, and totals
│   ├── FilterPanel.jsx      # Category checkboxes, price range inputs, sort select, and reset
│   ├── ProductCard.jsx      # Individual product card and Add to Cart button
│   └── SearchBar.jsx        # Accessible search input
├── hooks/
│   ├── useCart.js           # Cart state, stock clamping, coupon rules, and localStorage sync
│   ├── useDebounce.js       # Generic debounce hook for search input
│   └── useProducts.js       # Product fetching with AbortController cleanup, retry, and derived categories
└── utils/
    ├── cart.js              # Pure currency rounding and subtotal/discount/total calculations
    └── filterProducts.js    # Pure combined search, category, price range, and sort logic
```

**Why this organization:**
- **`utils/`** holds pure functions (`filterProducts`, `calculateCartTotals`) with no React dependencies, making the core filtering and pricing rules easy to follow, debug, and unit-test.
- **`hooks/`** encapsulates stateful browser/async logic (data fetching, debouncing, `localStorage` persistence, and coupon state transitions) so UI components stay focused on rendering.
- **`components/`** contains focused, presentational UI pieces that receive data and callbacks via props.
- **`app/`** stays thin and only composes hooks, URL sync, and top-level layout.

## Key Decisions & Trade-offs

- **Client-side filtering over 100 products:** Since the API returns all 100 items in a single request (`?limit=100`), fetching once and filtering/sorting in memory with `useMemo` makes filter combinations instant without extra network round-trips. The trade-off is that this approach wouldn't scale to thousands of products without server-side filtering and pagination.
- **Debounced search with controlled input:** Local `search` state updates immediately so typing feels responsive, while `useDebounce(search, 300)` delays filtering and URL updates by 300ms.
- **URL sync with `router.replace(..., { scroll: false })`:** Using `replace` instead of `push` keeps the URL shareable and refresh-safe without flooding browser history on every filter change. Invalid `min`/`max`/`sort` query params are sanitized on load, and the page wraps `CatalogContent` in `<Suspense>` as required by Next.js when using `useSearchParams`.
- **Cart persistence with `useSyncExternalStore`:** Reading `localStorage` via `useSyncExternalStore` (with an empty server snapshot) avoids SSR hydration mismatches in Next.js, avoids calling `setState` synchronously inside `useEffect`, and automatically syncs cart updates across browser tabs via the `storage` event.
- **Coupon enforcement inside cart updates:** Instead of watching `subtotal` in a separate `useEffect`, `updateCartItems` recalculates the next subtotal whenever items are updated or removed and immediately strips `SAVE10` with an explanatory message if it drops below `$500`.
- **Standard `<img>` vs `next/image`:** Kept native `<img>` for external DummyJSON thumbnails to keep setup simple and avoid local environment issues with Next.js's native image worker binary. The trade-off is foregoing Next.js automatic image resizing/format conversion.
- **Webpack + `@tailwindcss/postcss` + `@next/swc-wasm-nodejs`:** Local Windows Application Control blocked the native `@next/swc-win32-x64-msvc` addon, so the project uses `--webpack` with WASM SWC bindings and `@tailwindcss/postcss` for Tailwind CSS v4.

## Assumptions

- Coupon code input is trimmed and case-insensitive (`save10` and `SAVE10` are both accepted).
- Price range bounds are inclusive (`min <= price <= max`). Empty inputs mean unbounded.
- "Sort by rating" defaults to highest-rated first (`rating-desc`).
- Prices are treated as USD (`$`) and rounded to 2 decimal places (`Math.round(value * 100) / 100`) to avoid floating-point precision issues (e.g., around the `$500` threshold).
- Stock limits are enforced against the `stock` field returned when products are loaded; products with `stock <= 0` are marked out of stock and cannot be added.

## What I Would Improve With More Time

- **Automated tests:** Add Vitest + React Testing Library tests covering combined search/filter/sort logic, URL param parsing, stock clamping, and the `SAVE10` auto-removal edge cases.
- **Validation & UX feedback:** Show an inline hint if `minPrice > maxPrice`, display a count of matching results (e.g., "Showing 12 of 100 products"), and add a subtle toast/confirmation when adding items to the cart.
- **Accessibility:** Trap keyboard focus inside `CartDrawer` while open and restore focus to the Cart trigger button on close.
- **Image optimization:** Configure `images.remotePatterns` for `cdn.dummyjson.com` and switch product thumbnails to `next/image`.
- **Scalability:** Add pagination or infinite scrolling and server-side querying if the catalog grows beyond 100 items, plus live stock verification on checkout.

## AI Tools Used

I used an AI coding assistant (**Antigravity / Gemini**) for:
- Debugging the initial Next.js 16 / Tailwind CSS v4 setup issue on Windows (native SWC binary blocked by Windows Application Control and switching Tailwind from `@tailwindcss/turbopack` to `@tailwindcss/postcss`).
- Reviewing code incrementally at each step to catch bugs (such as ESLint `react-hooks/set-state-in-effect` errors, import casing mismatches, and edge cases in URL parsing and cart state) and refactoring `useCart` to `useSyncExternalStore`.
- Helping structure and draft this README.
