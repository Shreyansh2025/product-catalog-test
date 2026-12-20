import { Geist, Geist_Mono } from "next/font/google";
import { Footer } from "@/components/Footer";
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
  title: "Product Catalog",
  description:
    "Browse, search, filter, and sort products with a persistent shopping cart.",
  keywords: ["product catalog", "online store", "shopping cart", "products"],
  openGraph: {
    title: "Product Catalog",
    description:
      "Browse, search, filter, and sort products with a persistent shopping cart.",
    type: "website",
    locale: "en_US",
    siteName: "Product Catalog",
  },
  twitter: {
    card: "summary",
    title: "Product Catalog",
    description:
      "Browse, search, filter, and sort products with a persistent shopping cart.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

const themeInitScript = `try{if(localStorage.getItem("theme")==="dark")document.documentElement.classList.add("dark");}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        id="top"
        className="min-h-full flex flex-col font-sans bg-stone-50 text-stone-900 dark:bg-zinc-950 dark:text-zinc-100"
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-3.5 focus:py-2 focus:rounded-md focus:bg-stone-900 focus:text-white dark:focus:bg-zinc-100 dark:focus:text-zinc-950 focus:text-sm focus:font-medium focus:shadow-md focus:outline-none"
        >
          Skip to main content
        </a>
        {children}
        <Footer />
      </body>
    </html>
  );
}
