"use client";
import { useState } from "react";

export function ProductImage({
  src,
  alt,
  className = "w-full h-full object-contain",
  loading = "lazy",
  fallbackIconClassName = "w-10 h-10 text-slate-300 dark:text-slate-400",
}) {
  const [failedSrc, setFailedSrc] = useState(null);
  const [loadedSrc, setLoadedSrc] = useState(null);

  const hasValidSrc = typeof src === "string" && src.trim() !== "";
  const hasError = !hasValidSrc || failedSrc === src;
  const isLoaded = hasValidSrc && loadedSrc === src;

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt || "Product image unavailable"}
        className="w-full h-full flex flex-col items-center justify-center gap-1.5 text-slate-400"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={fallbackIconClassName}
          aria-hidden="true"
        >
          <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
          <circle cx="9" cy="9" r="2" />
          <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
        </svg>
        <span className="sr-only">Image unavailable</span>
      </div>
    );
  }

  return (
    <>
      {!isLoaded && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-slate-100/70 animate-pulse"
        />
      )}
      {/* Native <img> allows direct CDN loading and custom fallback handling without proxy config */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading={loading}
        decoding="async"
        onLoad={() => setLoadedSrc(src)}
        onError={() => setFailedSrc(src)}
        className={`relative z-[1] ${className}`}
      />
    </>
  );
}
