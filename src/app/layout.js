import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Product Catalog | Browse, Filter & Shop",
  description:
    "Browse our product catalog with instant search, category and price filters, sorting, pagination, dark mode, and a persistent shopping cart.",
  keywords: [
    "product catalog",
    "online store",
    "shopping cart",
    "ecommerce",
    "products",
    "browse products",
  ],
  openGraph: {
    title: "Product Catalog | Browse, Filter & Shop",
    description:
      "Browse, search, filter, and sort products with a persistent shopping cart and dark/light mode.",
    type: "website",
    locale: "en_US",
    siteName: "Product Catalog",
  },
  twitter: {
    card: "summary",
    title: "Product Catalog | Browse, Filter & Shop",
    description:
      "Browse, search, filter, and sort products with a persistent shopping cart.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans bg-stone-100 text-stone-900 dark:bg-zinc-950 dark:text-zinc-100">
        {children}
      </body>
    </html>
  );
}
