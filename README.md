# CatalogCore — Product Catalog

A responsive e-commerce product catalog built with **Next.js 16 (App Router, JavaScript)**, **React 19**, and **Tailwind CSS v4**, powered by the [DummyJSON Products API](https://dummyjson.com/products?limit=100).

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

- **Title-Only Debounced Search:** 300ms debounced, case-insensitive, whitespace-trimmed search strictly matching product titles (excluding brand-only and tag-only matches), with an inline clear button.
- **Combined Multi-Filter & Sorting:** Multi-select category checkboxes with selected-count badge, inclusive min/max price filtering with invalid-range detection (`min > max`) and one-click **Swap** / **Clear**, removable active filter chips, **Reset all filters**, and 5 sorting modes:
  - Price: Low to High (`price-asc`)
  - Price: High to Low (`price-desc`)
  - Rating: High to Low (`rating-desc`)
  - Rating: Low to High (`rating-asc`)
  - Fastest Delivery (`fastest`)
- **URL State Synchronization & Browser History:** Search (`q`), categories (`categories`), price range (`min`, `max`), sort (`sort`), and pagination (`page`, 12 items/page) stay synced with URL query parameters so refreshing, sharing links, and using browser **Back/Forward** restore the exact catalog view while invalid parameters are safely cleaned up.
- **Persistent Shopping Cart & `SAVE10` Coupon Rules:** Slide-over cart drawer backed by `localStorage` via `useSyncExternalStore` with cross-tab sync, quantity clamping (`1` to `product.stock`), clear-cart control, safe corrupted-storage recovery, and `SAVE10` (10% off on `$500+` subtotals with automatic removal and explanation if subtotal drops below `$500`).
- **Product Details Modal & Gallery:** Multi-image gallery with thumbnail switching, click-to-enlarge full-size image lightbox, layered `Escape` handling, body scroll lock, specifications, non-clickable tags, and customer reviews.
- **Responsive Light/Dark UI & Accessibility:** `CatalogCore` visual theme with `Outfit` headings and `Source Sans 3` body text (`next/font/google`), neutral slate + royal-blue palette across light and dark modes, semantic landmarks, skip-to-content link, unique `useId()` form labels across desktop/mobile panels, semantic `<button>` controls, and layouts verified from `360px` mobile to `1440px` desktop.

---

## Tech Stack

- **Framework:** Next.js `16.5.3` (App Router, JavaScript)
- **UI Library:** React `19.3.1`
- **Styling & Typography:** Tailwind CSS `v4.3.3` (`@tailwindcss/postcss`), `Outfit` & `Source Sans 3` via `next/font/google`
- **Data Source:** DummyJSON Products REST API (`https://dummyjson.com/products?limit=100`)
- **Linting:** ESLint `10` with `eslint-config-next`

---

## 1. How to Run Locally

### Prerequisites

- **Node.js 20.9+** (required by Next.js `16.5.3`; tested on Node.js `24.14.0`)
- **npm** `10+`

### Setup & Commands

```bash
# 1. Clone the repository
git clone https://github.com/Shreyansh2025/product-catalog-test.git
cd product-catalog-test

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

```bash
npm run lint   # Run ESLint across the codebase
npm run build  # Create an optimized production build (--webpack)
npm run start  # Start the production server
```

### Environment Variables

None required. The application fetches catalog data directly from the public DummyJSON endpoint (`https://dummyjson.com/products?limit=100`).

---

## 2. Folder Structure

```text
├── docs/
│   └── screenshots/                # Desktop, dark mode, cart, modal, and mobile screenshots
└── src/
    ├── app/
    │   ├── globals.css             # Tailwind CSS v4 import, class-based dark variant, font tokens
    │   ├── layout.js               # Root Server Component, Outfit & Source Sans 3 fonts, SEO, skip link
    │   └── page.js                 # Top-level catalog composition wiring hooks, layout, overlays & toast
    ├── components/
    │   ├── CartDrawer.jsx          # Slide-over cart, thumbnails, quantity controls, SAVE10 & price breakdown
    │   ├── FilterPanel.jsx         # Sort select, min/max price inputs, category checkboxes, unique useId()
    │   ├── Footer.jsx              # Server-rendered semantic footer
    │   ├── Header.jsx              # Sticky CatalogCore header with brand mark, SearchBar, ThemeToggle & Cart
    │   ├── MobileFilterDrawer.jsx  # Slide-over mobile filter drawer with Escape & scroll lock
    │   ├── Pagination.jsx          # Responsive pagination (compact mobile bar + numbered desktop buttons)
    │   ├── ProductCard.jsx         # Semantic <article> card with object-contain image, rating & review count
    │   ├── ProductCardSkeleton.jsx # Pulsing loading skeleton matching ProductCard layout
    │   ├── ProductGrid.jsx         # Responsive grid, loading skeletons, API error retry & contextual empty states
    │   ├── ProductImage.jsx        # Standard <img> wrapper with object-contain & SVG error fallback
    │   ├── ProductModal.jsx        # Product detail modal with gallery, zoom lightbox & customer reviews
    │   ├── SearchBar.jsx           # Accessible title search input with icon and clear button
    │   └── ThemeToggle.jsx         # Dark/Light toggle synced via useSyncExternalStore & localStorage
    ├── hooks/
    │   ├── useCart.js              # useSyncExternalStore cart persistence, cross-tab sync & coupon feedback
    │   ├── useCatalogState.js      # Combined filter/sort/pagination state synced with URL query params
    │   ├── useDebounce.js          # Generic 300ms debounce hook for search and price inputs
    │   ├── useDialogFocus.js       # Layered Escape handler and reference-counted body scroll lock
    │   └── useProducts.js          # Product fetching with AbortController cleanup, payload check & retry
    └── utils/
        ├── cart.js                 # Pure cart sanitization, storage parsing, item transitions & totals math
        ├── catalogUrl.js           # Pure URL query param parsing, validation & serialization
        ├── couponUtils.js          # Pure SAVE10 validation, 10% discount math & auto-removal rules
        └── filterProducts.js       # Pure title-only search, category/price filtering & non-mutating sort
```

### Why It Is Organized This Way

- **`src/utils/`** holds pure JavaScript functions with zero React dependencies (`filterProducts`, `catalogUrl`, `couponUtils`, `cart`) so filtering, URL rules, and money/coupon math stay easy to read, reason about, and modify independently.
- **`src/hooks/`** isolates stateful and browser-specific concerns (`fetch` + `AbortController`, debouncing, URL sync, `localStorage` persistence, and dialog scroll/Escape handling).
- **`src/components/`** contains focused, reusable UI pieces that receive data and callbacks through props.
- **`src/app/`** handles Next.js App Router layout/metadata (`layout.js`) and top-level page composition (`page.js`).

---

## 3. Key Decisions & Trade-offs

- **Client-side filtering & pagination over 100 products:** DummyJSON returns all 100 items in one lightweight request (`?limit=100`). Fetching once and filtering/sorting/slicing in memory (`useMemo`) makes every filter toggle instant while capping rendered DOM cards to 12 per page. For catalogs with thousands of SKUs, filtering and pagination would move server-side.
- **Product details modal instead of `/products/[id]` routes:** Opening product details in a modal keeps browsing fast and preserves the user's exact scroll position, filter state, and pagination without full-page navigation, at the trade-off of not having standalone indexable product URLs.
- **URL synchronization with optimistic draft state (`useCatalogState`):** Reading filter state from `useSearchParams()` makes links refresh-safe, shareable, and compatible with browser Back/Forward navigation. Keeping a short-lived local draft keyed to the current query string avoids checkbox/select flicker during async `router.push` transitions while snapping back to the URL on Back/Forward without calling `setState` inside `useEffect`.
- **Cart persistence & `SAVE10` rules (`useSyncExternalStore` + `couponUtils`):** Using `useSyncExternalStore` with an empty server snapshot avoids SSR hydration mismatches and enables cross-tab synchronization via the `storage` event. `SAVE10` is trimmed and case-insensitive, applies 10% off at `$500.00+` (using epsilon-safe `roundMoney`), and automatically removes itself with a non-conflicting warning whenever subtotal drops below `$500.00`.
- **Standard `<img>` inside `ProductImage.jsx`:** Kept native `<img>` (with `object-contain`, `loading="lazy"`, and an SVG fallback on load error) for external DummyJSON images instead of `next/image` to keep setup simple without extra remote image proxy configuration.
- **Simple exact-match `getShippingDays`:** In `src/utils/filterProducts.js`, `Fastest Delivery` maps the 6 known DummyJSON `shippingInformation` strings (`"Ships overnight"`, `"Ships in 1-2 business days"`, `"Ships in 3-5 business days"`, `"Ships in 1 week"`, `"Ships in 2 weeks"`, `"Ships in 1 month"`) to numeric ranks (`1–6`, fallback `999`). It is explicit, readable, and avoids fragile regex parsing for a fixed dataset.
- **Webpack + `@next/swc-wasm-nodejs` on Windows:** Local Windows Application Control blocked the native `@next/swc-win32-x64-msvc` addon, so `dev` and `build` use `--webpack` with WASM SWC bindings and `@tailwindcss/postcss`.

---

## 4. What I Would Improve With More Time

- **Automated unit and integration tests:** Add automated tests covering `filterProducts`, `catalogUrl`, `couponUtils` (`SAVE10` edge cases), and `useCart` storage recovery.
- **Image optimization with `next/image`:** Configure `images.remotePatterns` for `cdn.dummyjson.com` and migrate `ProductImage.jsx` to `next/image` for automatic responsive sizing and WebP/AVIF conversion.
- **Server-side filtering & pagination:** Move search, filtering, sorting, and cursor/page pagination to API routes or Server Components when scaling beyond a few hundred products.
- **Dedicated `/products/[id]` routes:** Add dynamic product pages with `generateMetadata` and JSON-LD product schema for direct product sharing and SEO.
- **Regex-based shipping duration parser:** Replace the exact string lookup in `getShippingDays` with a parser that extracts numeric days/weeks/months if the API adds new shipping text formats.

---

## 5. Assumptions Made

- Product prices are treated as USD (`$`) and rounded to 2 decimal places (`Math.round((num + Number.EPSILON) * 100) / 100`) to avoid floating-point drift around decimal items and the `$500.00` coupon threshold.
- Search matches product **titles** only, case-insensitively with leading/trailing whitespace ignored.
- Price range bounds are inclusive (`min <= price <= max`); empty inputs mean unbounded, and `min > max` yields 0 results with an inline alert and Swap/Clear actions.
- Coupon code `SAVE10` is trimmed and case-insensitive (`save10` and `SAVE10` both work); below `$500.00` discount is `$0.00`, at `$500.00` discount is `$50.00` (final `$450.00`), at `$1000.00` discount is `$100.00` (final `$900.00`).
- Stock limits are enforced against the `stock` value loaded from DummyJSON; items with `stock <= 0` are marked out of stock and disabled.

---

## 6. AI Tools Disclosure

- **Antigravity (Gemini):** Used as a coding assistant during setup and refinement—including troubleshooting Windows Application Control with Next.js 16 / Tailwind CSS v4 (`@next/swc-wasm-nodejs` + `--webpack`), refactoring hooks (`useCart`, `useCatalogState`, `useDialogFocus`) and pure utilities (`filterProducts`, `catalogUrl`, `couponUtils`, `cart`), tightening accessibility and responsive behavior, verifying builds/browser flows, and keeping this README accurate.
- **Google Stitch:** Used solely as a visual design direction and token reference (`CatalogCore` branding, neutral slate + royal-blue palette, `Outfit` / `Source Sans 3` typography pairing, and card/cart layout hierarchy)—no static Stitch HTML or vanilla JS was copied into the project.
