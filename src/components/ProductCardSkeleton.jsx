export function ProductCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col bg-white dark:bg-zinc-900 rounded-lg border border-stone-200 dark:border-zinc-800 p-3.5 animate-pulse"
    >
      <div className="h-48 rounded-md bg-stone-200/80 dark:bg-zinc-800" />

      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="h-3.5 w-20 rounded bg-stone-200/80 dark:bg-zinc-800" />
        <div className="h-3.5 w-12 rounded bg-stone-200/80 dark:bg-zinc-800" />
      </div>

      <div className="mt-2 space-y-2 min-h-[2.5rem]">
        <div className="h-3.5 w-full rounded bg-stone-200/80 dark:bg-zinc-800" />
        <div className="h-3.5 w-2/3 rounded bg-stone-200/80 dark:bg-zinc-800" />
      </div>

      <div className="mt-2 flex items-center gap-2">
        <div className="h-5 w-16 rounded bg-stone-200/80 dark:bg-zinc-800" />
        <div className="h-3.5 w-10 rounded bg-stone-200/80 dark:bg-zinc-800" />
      </div>

      <div className="mt-auto pt-3.5">
        <div className="h-9 w-full rounded-md bg-stone-200/80 dark:bg-zinc-800" />
      </div>
    </div>
  );
}
