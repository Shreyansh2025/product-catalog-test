# CatalogCore — Product Catalog

A modern, responsive e-commerce product catalog built with **Next.js 16 (App Router, JavaScript)**, **React 19**, and **Tailwind CSS v4**, powered by the [DummyJSON Products API](https://dummyjson.com/products?limit=100).

**Live Demo:** [https://product-catalog-bonc.vercel.app/](https://product-catalog-bonc.vercel.app/)  
**Repository:** [https://github.com/Shreyansh2025/product-catalog-test](https://github.com/Shreyansh2025/product-catalog-test)

---

## Screenshots

| Desktop — Light Mode | Desktop — Dark Mode |
| --- | --- |
| ![CatalogCore Desktop Light Mode](docs/screenshots/desktop-light.png) | ![CatalogCore Desktop Dark Mode](docs/screenshots/desktop-dark.png) |

| Shopping Cart & `SAVE10` Discount | Product Details Modal | Mobile View (360px) |
| --- | --- | --- |
| ![CatalogCore Cart Drawer](docs/screenshots/desktop-cart.png) | ![CatalogCore Product Modal](docs/screenshots/desktop-modal.png) | ![CatalogCore Mobile 360px](docs/screenshots/mobile-360.png) |

---

## Features

- **Title-Only Debounced Search:** 300ms debounced, case-insensitive, whitespace-trimmed search strictly matching product titles (excluding brand-only and tag-only matches), with instant inline clear support.
- **Combined Multi-Filter & Sorting:** Multi-select category filtering with selected-count indicator, inclusive minimum/maximum price range filtering with invalid-range detection and one-click Min/Max swap, removable active filter chips, **Reset All**, and 5 sorting modes:
  - Price: Low to High (`price-asc`)
  - Price: High to Low (`price-desc`)
  - Rating: High to Low (`rating-desc`)
  - Rating: Low to High (`rating-asc`)
  - Fastest Delivery (`fastest`)
- **Full URL State Synchronization & Browser History:** Search (`q`), categories (`categories`), price range (`min`, `max`), sort (`sort`), and pagination (`page`) sync cleanly with the URL. Refreshing, sharing links, and using browser **Back/Forward** navigation restore the exact catalog state, while invalid query parameters are normalized safely without history loops.
- **Persistent Shopping Cart & `SAVE10` Coupon Engine:** Slide-over cart drawer persisted in `localStorage` via `useSyncExternalStore` with cross-tab synchronization, stock-limit enforcement (`1` to `product.stock`), clear-cart control, safe handling of corrupted `localStorage` data, and automatic `SAVE10` coupon validation and removal.
- **Product Details Modal & Image Gallery:** Semantic modal with multi-image thumbnail switching, click-to-enlarge full-size preview, layered `Escape` handling, product specifications, and customer reviews.
- **Light & Dark Mode (`CatalogCore` Design System):** Neutral slate surfaces with royal-blue primary accents, `Outfit` headings + `Source Sans 3` body typography (`next/font/google`), zero-flash theme persistence, and full responsive layouts verified across `360px`, `390px`, `768px`, `1024px`, and `1440px`.
- **Accessibility:** Semantic landmarks (`<header>`, `<main>`, `<aside>`, `<nav>`, `<article>`, `<footer>`), skip-to-content link, unique `useId()` form labels across desktop and mobile panels, focus trapping & focus restoration inside modals/drawers (`useDialogFocus`), keyboard-operable product cards (no clickable `<div>` wrappers), and ARIA live regions.
- **Automated Test Suite:** 51 Vitest + React Testing Library tests covering filtering, sorting, cart transitions, storage corruption recovery, `SAVE10` rules, URL sync, data fetching, and UI/accessibility behaviors.

---

## Tech Stack

- **Framework:** Next.js `16.5.3` (App Router, JavaScript)
- **UI Library:** React `19.3.1`
- **Styling & Typography:** Tailwind CSS `v4.3.3` (`@tailwindcss/postcss`), `Outfit` & `Source Sans 3` via `next/font/google`
- **Data Source:** DummyJSON Products REST API (`https://dummyjson.com/products?limit=100`)
- **Testing:** Vitest `3`, React Testing Library `16`, `@testing-library/user-event`, `@testing-library/jest-dom`, `jsdom`
- **Linting:** ESLint `10` with `eslint-config-next`

---

## Installation & Running Locally

### Prerequisites

- **Node.js 20.9+** (required by Next.js `16.5.3`; tested on Node.js `24.14.0`)
- **npm** `10+`

### Setup & Development

```bash
# 1. Clone the repository
git clone https://github.com/Shreyansh2025/product-catalog-test.git
cd product-catalog-test

# 2. Install dependencies
npm install

# 3. Start the local development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

```bash
npm run dev         # Start Next.js development server (--webpack)
npm run build       # Create an optimized production build (--webpack)
npm run start       # Start the production server
npm run lint        # Run ESLint across the codebase
npm run test        # Run all Vitest unit and component tests once
npm run test:watch  # Run Vitest in interactive watch mode
```

### Environment Variables

No environment variables are required. The application fetches catalog data directly from the public DummyJSON endpoint (`https://dummyjson.com/products?limit=100`).

---

## Folder Structure

```text
├── docs/
│   └── screenshots/              # Verified desktop, cart, modal, and mobile screenshots
├── src/
│   ├── __tests__/
│   │   ├── cart.test.js          # Cart persistence, stock limits, corruption handling, cross-tab sync
│   │   ├── catalogUrl.test.js    # URL parsing, serialization, invalid params, Back/Forward sync
│   │   ├── components.test.jsx   # UI & accessibility tests (cards, filters, cart, modal Escape)
│   │   ├── couponUtils.test.js   # SAVE10 thresholds, case-insensitivity, auto-removal, rounding
│   │   ├── filterProducts.test.js# Title-only search, categories, price range, all sorts, immutability
│   │   └── useProducts.test.js   # Fetch lifecycle, retry recovery, AbortController cleanup
│   ├── app/
│   │   ├── globals.css           # Tailwind CSS v4 import, class-based dark variant, font mapping
│   │   ├── layout.js             # Root Server Component, Outfit & Source Sans 3 fonts, SEO, skip link
│   │   └── page.js               # Thin catalog page wiring hooks, layout, overlays, and toast
│   ├── components/
│   │   ├── CartDrawer.jsx        # Slide-over cart with focus trap, SAVE10 feedback, and price breakdown
│   │   ├── FilterPanel.jsx       # Grouped sort, min/max price, category checkboxes, unique useId()
│   │   ├── Footer.jsx            # Server-rendered semantic footer
│   │   ├── Header.jsx            # Sticky CatalogCore header with brand mark, SearchBar, Theme & Cart
│   │   ├── MobileFilterDrawer.jsx# Accessible mobile slide-over filter drawer with focus trap
│   │   ├── Pagination.jsx        # Responsive pagination (compact mobile + numbered desktop)
│   │   ├── ProductCard.jsx       # Semantic <article> card with object-contain image, rating & reviews
│   │   ├── ProductCardSkeleton.jsx# Pulsing loading skeleton matching ProductCard dimensions
│   │   ├── ProductGrid.jsx       # Responsive product grid, loading skeletons, error & contextual empty states
│   │   ├── ProductImage.jsx      # Reusable image wrapper with object-contain & graceful error fallback
│   │   ├── ProductModal.jsx      # Product detail modal with gallery, zoom lightbox, and layered Escape
│   │   ├── SearchBar.jsx         # Accessible title search input with inline clear button
│   │   └── ThemeToggle.jsx       # Light/Dark toggle powered by useSyncExternalStore
│   ├── hooks/
│   │   ├── useCart.js            # useSyncExternalStore cart store, cross-tab sync & coupon feedback
│   │   ├── useCatalogState.js    # Combined filter/sort/pagination state + bidirectional URL sync
│   │   ├── useDebounce.js        # Generic 300ms debounce hook for search and price inputs
│   │   ├── useDialogFocus.js     # Reusable Escape, body scroll lock, focus trap & focus restoration
│   │   └── useProducts.js        # Product fetching with AbortController cleanup, validation & retry
│   └── utils/
│       ├── cart.js               # Pure cart item/storage sanitization, transitions & totals math
│       ├── catalogUrl.js         # Pure URL query parsing, validation & serialization
│       ├── couponUtils.js        # Pure SAVE10 validation, discount calculation & auto-removal rules
│       └── filterProducts.js     # Pure title-only search, category/price filtering & non-mutating sort
├── vitest.config.mjs             # Vitest configuration with React plugin & @/ alias
└── vitest.setup.js               # Testing Library jest-dom matchers & automatic DOM cleanup
```

---

## Architecture & Key Decisions

- **Strict separation of business logic from UI (`utils/` → `hooks/` → `components/`):** Pure functions in `src/utils/` contain zero React or browser dependencies, keeping search, filtering, sorting, URL parsing, currency rounding, and `SAVE10` coupon rules deterministic and straightforward to unit-test.
- **Why client-side filtering & pagination is appropriate for 100 products:** The DummyJSON endpoint returns all 100 products in a single lightweight JSON payload (`?limit=100`). Fetching once on load (with `AbortController` cleanup and retry recovery) and deriving filtered/sorted/paginated results via `useMemo` avoids redundant network roundtrips on every filter toggle, delivers instant interactions, and caps rendered DOM nodes to 12 cards per page. For catalogs with thousands of SKUs, filtering and pagination would move server-side.
- **Optimistic URL-driven state (`useCatalogState`):** Query parameters are the canonical source of truth for shareability, reload recovery, and browser Back/Forward navigation. An optimistic draft keyed to the current query string (`draft.urlKey === rawQueryString`) delivers 0ms UI responsiveness on checkboxes, sort selects, and pagination while `router.push` transitions settle — and automatically snaps back to the URL whenever Back/Forward fires, avoiding `setState` inside `useEffect` and preventing infinite update loops.
- **Hydration-safe cart persistence (`useSyncExternalStore`):** `useCart` returns an immutable `EMPTY_CART` server snapshot during SSR/prerendering and reads sanitized `localStorage` on the client, preventing hydration mismatches while automatically synchronizing updates across open browser tabs via the `storage` event.
- **Reusable accessible dialog lifecycle (`useDialogFocus`):** All overlays (`CartDrawer`, `MobileFilterDrawer`, `ProductModal`, and the full-size image lightbox) share a single lightweight hook for reference-counted body scroll locking, `Tab`/`Shift+Tab` focus trapping, layered `Escape` handling, and restoring focus to the triggering element on close.
- **Native `<img>` via `ProductImage`:** Keeps external DummyJSON CDN image loading simple and supports immediate custom SVG fallbacks on broken URLs without requiring image proxy configuration.

---

## Filtering & URL Synchronization

Supported URL query parameters:

| Parameter | Purpose | Example | Validation / Default |
| --- | --- | --- | --- |
| `q` | Title search query (trimmed, case-insensitive) | `?q=iPhone` | Omitted when blank |
| `categories` | Comma-separated category slugs | `?categories=beauty,fragrances` | Deduplicated, empties stripped |
| `min` | Inclusive minimum price | `?min=50` | Must be finite `>= 0`; invalid ignored |
| `max` | Inclusive maximum price | `?max=300` | Must be finite `>= 0`; invalid ignored |
| `sort` | Sort mode (`price-asc`, `price-desc`, `rating-desc`, `rating-asc`, `fastest`) | `?sort=rating-asc` | Invalid values ignored |
| `page` | Current page number (`12` items/page) | `?page=2` | Integer `>= 1`; omitted when `1` |

- Text inputs (`q`, `min`, `max`) debounce by `300ms` before updating the URL via `router.push(..., { scroll: false })`.
- Category toggles, sort changes, pagination, and clearing filters update immediately via `router.push`, building clean history entries so browser **Back** and **Forward** work seamlessly.
- Invalid or out-of-range query parameters (e.g., `?min=-20&sort=unknown&page=0`) are safely ignored and normalized via `router.replace` so they do not trap the user's Back button.
- When `min > max`, `filterProducts` returns `[]` cleanly, the filter panel displays an accessible `role="alert"` notice with a one-click **Swap** action, and the catalog empty state offers **Swap min & max** and **Clear price range** recovery buttons.

---

## Cart & Coupon Business Rules (`SAVE10`)

- **Quantity & Stock Guards:** Adding an existing product increments its quantity instead of duplicating the row. Quantities are strictly clamped to `1 <= quantity <= product.stock`. Out-of-stock products (`stock <= 0`) cannot be added and show disabled controls.
- **Corrupted Storage Recovery:** `parseStoredCart` validates JSON syntax, root shape, item fields (`id`, `title`, finite non-negative `price`, integer `stock >= 1`), deduplicates IDs, clamps quantities to stock, and drops ineligible coupons automatically.
- **Currency Rounding:** All monetary calculations use `roundMoney(value)` (`Math.round((num + Number.EPSILON) * 100) / 100`) to avoid binary floating-point drift around decimal prices and the `$500` threshold.
- **`SAVE10` Coupon Rules:**
  - Case-insensitive and trims surrounding whitespace (`"  save10  "` is accepted).
  - Requires a minimum subtotal of **$500.00** to unlock a **10%** discount.
  - If removing items or reducing quantities drops the subtotal below **$500.00**, `SAVE10` is **automatically removed** and a clear warning notice explains why.
  - The UI guarantees that an applied-coupon success state and an automatic-removal warning are **never displayed simultaneously**.
  - Once the subtotal qualifies again (`>= $500.00`), the user can re-apply `SAVE10`.

| Scenario | Subtotal | Discount | Final Total |
| --- | ---: | ---: | ---: |
| Below threshold (`SAVE10` rejected) | `$499.00` | `$0.00` | `$499.00` |
| Exact threshold (`SAVE10` applied) | `$500.00` | `$50.00` | `$450.00` |
| Above threshold (`SAVE10` applied) | `$1000.00` | `$100.00` | `$900.00` |
| Drops below threshold after applying | `$400.00` | `$0.00` (auto-removed) | `$400.00` |

---

## Testing

Run the full automated test suite with:

```bash
npm run test
```

The test suite currently includes **51 passing tests across 6 test files**:

- **`filterProducts.test.js` (17 tests):** Title-only matching, case-insensitivity, whitespace trimming, rejection of brand-only and tag-only queries, multi-category filtering, inclusive min/max price, `min > max` handling, combined filters, no-results scenario, all 5 sort modes (including `rating-asc`), and source array immutability.
- **`couponUtils.test.js` (8 tests):** Invalid/empty codes, `SAVE10` and lowercase/trimmed `save10`, `< $500` rejection (`$499`), exact 10% at `$500` (`$50`), above `$500` (`$1000` -> `$100`), auto-removal at `$400`, and decimal currency rounding.
- **`cart.test.js` (10 tests):** Adding items, duplicate increment, out-of-stock rejection, quantity bounds (`1` to `stock`), item removal, clear cart, `localStorage` restoration, corrupted storage recovery, `SAVE10` auto-removal & re-application, and cross-tab `storage` event sync.
- **`catalogUrl.test.js` (8 tests):** Restoring filters from URL, updating URL on debounced and instant filter changes, omitting default params, safe handling of invalid query params, browser Back/Forward restoration without loops, and instant optimistic state during async Next.js transitions.
- **`useProducts.test.js` (3 tests):** Single fetch & sorted category extraction, error state & retry recovery without getting stuck loading, and `AbortController` cleanup on unmount.
- **`components.test.jsx` (5 tests):** `SearchBar` placeholder & clear action, `FilterPanel` sort options / category count / price alert / unique IDs, `ProductCard` semantic `<article>` & image error fallback, `CartDrawer` non-conflicting coupon states & `Escape` closing, and `ProductModal` layered `Escape` handling.

---

## Trade-offs

- **Client-side filtering over 100 items:** Trades server-side scalability for instant, zero-latency filtering/sorting over a fixed 100-item dataset.
- **WASM build/test bindings on Windows (`--webpack`, `@next/swc-wasm-nodejs`, `@rollup/wasm-node`):** Local Windows Application Control blocks native unsigned `.node` addons (`@next/swc-win32-x64-msvc` and `@rollup/rollup-win32-x64-msvc`). Using `--webpack` with `@next/swc-wasm-nodejs` for Next.js and a `rollup` override to `@rollup/wasm-node` for Vitest ensures reproducible builds and test runs across Windows, macOS, and Linux without sacrificing functionality.
- **No external state/routing libraries:** Keeping URL sync on native Next.js App Router hooks and cart persistence on `useSyncExternalStore` keeps the bundle lean and straightforward to reason about.

---

## Assumptions

- Prices returned by DummyJSON are treated as USD (`$`) rounded to 2 decimal places.
- Price range bounds are inclusive (`min <= price <= max`); empty min or max inputs mean unbounded.
- Product stock limits reflect the `stock` field returned at fetch time; products with `stock <= 0` are marked out of stock and cannot be added to the cart.
- Search matches product titles exclusively per assignment requirements.

---

## Future Improvements

- **Server-rendered product routes (`/products/[id]`):** Dedicated shareable product detail pages with dynamic `generateMetadata` and structured JSON-LD product markup.
- **Server-side filtering & pagination:** Move query filtering and cursor/page pagination to API routes or Server Components when scaling beyond a few hundred products.
- **Playwright E2E tests in CI:** Add automated browser end-to-end checks to GitHub Actions alongside `npm run lint`, `npm run test`, and `npm run build`.
- **Image optimization:** Configure `images.remotePatterns` for `cdn.dummyjson.com` if migrating `ProductImage` to `next/image`.

---

## AI Tools Disclosure

AI tools were used transparently as development and design aids:

- **Antigravity (Gemini):** Assisted with diagnosing Windows Application Control native addon issues (`@next/swc-wasm-nodejs` and `@rollup/wasm-node`), auditing functional/accessibility edge cases, refactoring catalog URL sync (`useCatalogState`), cart/coupon separation (`couponUtils`, `cart`), reusable dialog focus management (`useDialogFocus`), writing the Vitest + React Testing Library test suite, running Playwright browser verification across responsive viewports, and updating documentation.
- **Google Stitch:** Used as a visual design reference (`CatalogCore` branding, neutral slate + royal-blue palette, `Outfit` / `Source Sans 3` typography pairing, and clean card/cart layout hierarchy) adapted into the existing React/Next.js application.
