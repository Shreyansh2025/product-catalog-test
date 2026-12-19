# Product Catalog

A responsive product catalog built with Next.js (App Router, JavaScript) and Tailwind CSS v4 using the [DummyJSON Products API](https://dummyjson.com/products?limit=100).

**Live Demo:** [https://product-catalog-bonc.vercel.app/](https://product-catalog-bonc.vercel.app/)

## Features

- **Dark / Light Mode:** Warm Stone (light) and Neutral Zinc (dark) theme using Tailwind CSS v4 class-based dark mode (`@custom-variant dark`), saved to `localStorage` with `Geist` typography
- **Sticky Responsive Header & Debounced Search:** Full-width sticky header with 300ms debounced search, inline clear button, theme toggle, and cart badge; wraps cleanly onto two rows on mobile
- **Product Cards & Loading Skeletons:** Displays product image, discount badge, strikethrough original price, category/brand, rating, live stock status, shipping note, and stock-aware **Add to Cart** controls, with animated skeletons while loading
- **Product Detail Modal:** Clicking any card opens a modal with a multi-image gallery, click-to-enlarge full-size image preview, full description, shipping/warranty/return details, customer reviews, layered `Escape` handling, and background scroll lock
- **Filtering, Sorting & Active Filter Chips:** Collapsible sticky desktop sidebar and slide-over mobile filter drawer with multi-select categories, 300ms debounced min/max price range (with invalid range validation), sorting, and one-click removable filter chips
- **Pagination & URL State Sync:** Client-side pagination (`12` products/page, compact `Prev | Page X of Y | Next` bar on mobile, numbered buttons on desktop) synced to URL query params (`q`, `categories`, `min`, `max`, `sort`, `page`) so refreshing or sharing links restores the exact view
- **Persistent Shopping Cart & Coupon Rules:** Slide-over cart drawer persisted in `localStorage` with cross-tab sync (`useSyncExternalStore`), product thumbnails, brand/category details, unit price & line totals, stock clamping (`1` to `product.stock`), `"Added to cart"` toast feedback, and `SAVE10` (10% off on `$500+` subtotals with a live threshold hint and automatic removal if subtotal drops below `$500`)
- **SEO & Accessibility:** Server-rendered `metadata` (`title`, `description`, `keywords`, Open Graph, Twitter, `robots`) and semantic `<header>`, `<main>`, `<aside>`, `<nav>`, and `<footer>` landmarks, keyboard support (`Escape` to close modals/drawers), ARIA attributes, and visible focus rings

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
│   ├── globals.css               # Tailwind CSS v4 import, class-based dark variant, font theme
│   ├── layout.js                 # Root Server Component layout, Geist fonts, SEO metadata, Footer
│   └── page.js                   # Catalog page, sticky header, URL sync, pagination, drawers & toast
├── components/
│   ├── CartDrawer.jsx            # Slide-over cart, thumbnails, quantity controls, SAVE10 hint & totals
│   ├── FilterPanel.jsx           # Sort select, min/max price inputs, category checkboxes, reset
│   ├── Footer.jsx                # Server-rendered semantic footer
│   ├── Pagination.jsx            # Responsive pagination (compact mobile bar + numbered desktop buttons)
│   ├── ProductCard.jsx           # Product card with badges, stock count, and Add to Cart button
│   ├── ProductCardSkeleton.jsx   # Pulsing loading placeholder matching ProductCard
│   ├── ProductModal.jsx          # Product detail modal with gallery, zoom preview, and reviews
│   ├── SearchBar.jsx             # Accessible search input with icon and clear button
│   └── ThemeToggle.jsx           # Dark/Light toggle syncing .dark class and localStorage
├── hooks/
│   ├── useCart.js                # Cart state, stock clamping, coupon rules, and localStorage sync
│   ├── useDebounce.js            # Generic 300ms debounce hook for search and price inputs
│   └── useProducts.js            # Product fetching with AbortController cleanup, retry, and categories
└── utils/
    ├── cart.js                   # Shared coupon constants, money rounding, and cart total calculations
    └── filterProducts.js         # Pure combined search, category, price range, and sort logic
```

**Why this organization:**
- **`utils/`** holds pure functions (`filterProducts`, `calculateCartTotals`, `roundMoney`) with no React dependencies, making core filtering and pricing rules easy to follow, debug, and test.
- **`hooks/`** encapsulates stateful browser/async logic (data fetching, debouncing, `localStorage` persistence, and coupon state transitions) so UI components stay focused on rendering.
- **`components/`** contains focused UI pieces receiving data and callbacks via props.
- **`app/`** composes server metadata/layout (`layout.js`) and top-level page state and URL syncing (`page.js`).

## Key Decisions & Trade-offs

- **Client-side filtering & pagination over 100 products:** Since the API returns all 100 items in a single request (`?limit=100`), fetching once and filtering/slicing in memory (`useMemo` + `.slice()`) makes filter and page changes instant while capping rendered DOM cards to 12 per page. For thousands of products, this would move to server-side querying and pagination.
- **Debounced search and price inputs:** Local `search`, `minPrice`, and `maxPrice` state update immediately so typing stays smooth, while `useDebounce(..., 300)` delays filtering and URL updates by 300ms.
- **URL sync with `router.replace(..., { scroll: false })`:** Keeps links shareable and refresh-safe without flooding browser history. Query params are validated on load (`parsePriceParam`, `parsePageParam`), `?page=` is preserved during initial fetch (`pageForUrl`), and `CatalogContent` is wrapped in `<Suspense>` as required by Next.js for `useSearchParams`.
- **Cart persistence with `useSyncExternalStore`:** Reading `localStorage` with an empty server snapshot avoids SSR hydration mismatches, avoids calling `setState` in `useEffect`, and automatically syncs cart updates across browser tabs via the `storage` event.
- **Class-based dark mode without extra libraries:** Configuring Tailwind v4 `@custom-variant dark` and toggling `.dark` on `<html>` avoids Context re-renders and external packages while defaulting to dark mode with `suppressHydrationWarning`.
- **Standard `<img>` vs `next/image`:** Kept native `<img>` (with `loading="lazy"` on cards) for external DummyJSON thumbnails to keep setup simple without extra image config.
- **Webpack + `@tailwindcss/postcss` + `@next/swc-wasm-nodejs`:** Local Windows Application Control blocked the native `@next/swc-win32-x64-msvc` addon, so the project uses `--webpack` with WASM SWC bindings and `@tailwindcss/postcss` for Tailwind CSS v4.

## Assumptions

- Coupon code input is trimmed and case-insensitive (`save10` and `SAVE10` are both accepted).
- Price range bounds are inclusive (`min <= price <= max`). Empty inputs mean unbounded.
- "Sort by rating" defaults to highest-rated first (`rating-desc`).
- Prices are treated as USD (`$`) and rounded to 2 decimal places (`Math.round(value * 100) / 100`) to avoid floating-point precision issues around the `$500` threshold.
- Stock limits are enforced against the `stock` field returned when products are loaded; products with `stock <= 0` are marked out of stock and cannot be added.

## What I Would Improve With More Time

- **Automated tests:** Add Vitest + React Testing Library tests covering `filterProducts`, URL param parsing, stock clamping, and `SAVE10` auto-removal edge cases.
- **Server-rendered product pages:** Add `/products/[id]` routes with dynamic `generateMetadata` and JSON-LD product schema so individual products can be indexed directly by search engines.
- **Zero-flash light theme & focus trapping:** Persist theme in a cookie read on the server to remove the brief dark flash on reload for light-mode users, and trap keyboard focus inside open modals/drawers.
- **Image optimization & scale:** Configure `images.remotePatterns` for `cdn.dummyjson.com` to switch to `next/image`, and move filtering/pagination server-side if the catalog grows beyond 100 items.

## AI Tools Used

I used an AI coding assistant (**Antigravity / Gemini**) for:
- Debugging the initial Next.js 16 / Tailwind CSS v4 setup issue on Windows (native SWC binary blocked by Windows Application Control and switching Tailwind from `@tailwindcss/turbopack` to `@tailwindcss/postcss`).
- Reviewing code incrementally to catch edge cases (such as ESLint `react-hooks/set-state-in-effect` rules, URL page preservation while loading, Tailwind v4 dark mode specificity, and cart state synchronization) and refactoring `useCart` to `useSyncExternalStore`.
- Helping iterate on responsive UI polish and keeping this README up to date.
