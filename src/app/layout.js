import { Outfit, Source_Sans_3 } from "next/font/google";
import { Footer } from "@/components/Footer";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
});

const sourceSans3 = Source_Sans_3({
  variable: "--font-source-sans-3",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: "CatalogCore — Product Catalog",
  description:
    "Browse, search by title, filter by category and price, sort, and manage a persistent shopping cart with SAVE10 discounts.",
  keywords: [
    "CatalogCore",
    "product catalog",
    "online store",
    "shopping cart",
    "e-commerce",
  ],
  openGraph: {
    title: "CatalogCore — Product Catalog",
    description:
      "Browse, search, filter, and sort products with a persistent shopping cart.",
    type: "website",
    locale: "en_US",
    siteName: "CatalogCore",
  },
  twitter: {
    card: "summary",
    title: "CatalogCore — Product Catalog",
    description:
      "Browse, search, filter, and sort products with a persistent shopping cart.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

const themeInitScript = `
(function () {
  try {
    var saved = window.localStorage.getItem("theme");
    if (saved === "dark") {
      document.documentElement.classList.add("dark");
    } else if (saved === "light") {
      document.documentElement.classList.remove("dark");
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${outfit.variable} ${sourceSans3.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        id="top"
        className="min-h-full flex flex-col font-sans bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 selection:bg-blue-600/15 selection:text-blue-900 dark:selection:bg-blue-400/25 dark:selection:text-blue-100"
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-blue-600 focus:text-white focus:text-sm focus:font-medium focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
        >
          Skip to main content
        </a>
        {children}
        <Footer />
      </body>
    </html>
  );
}
