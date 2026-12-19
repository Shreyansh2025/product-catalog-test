export function ProductCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col bg-white dark:bg-zinc-900 rounded-xl border border-stone-200 dark:border-zinc-800 p-4 shadow-sm animate-pulse"
    >
      {/* Image placeholder */}
      <div className="h-48 rounded-lg bg-stone-200 dark:bg-zinc-800" />

      {/* Category line */}
      <div className="mt-3 h-3 w-1/3 rounded bg-stone-200 dark:bg-zinc-800" />

      {/* Two title lines */}
      <div className="mt-2 space-y-2">
        <div className="h-4 w-full rounded bg-stone-200 dark:bg-zinc-800" />
        <div className="h-4 w-2/3 rounded bg-stone-200 dark:bg-zinc-800" />
      </div>

      {/* Rating line */}
      <div className="mt-3 h-3.5 w-14 rounded bg-stone-200 dark:bg-zinc-800" />

      {/* Price row */}
      <div className="mt-2.5 flex items-center gap-2">
        <div className="h-5 w-16 rounded bg-stone-200 dark:bg-zinc-800" />
        <div className="h-3.5 w-12 rounded bg-stone-200 dark:bg-zinc-800" />
      </div>

      {/* Bottom button placeholder */}
      <div className="mt-auto pt-4">
        <div className="h-9 w-full rounded-lg bg-stone-200 dark:bg-zinc-800" />
      </div>
    </div>
  );
}
