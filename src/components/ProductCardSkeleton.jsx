export function ProductCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs animate-pulse"
    >
      <div className="h-48 rounded-xl bg-slate-200/80 dark:bg-slate-800" />

      <div className="mt-3.5 flex items-center justify-between gap-2">
        <div className="h-5 w-20 rounded-md bg-slate-200/80 dark:bg-slate-800" />
        <div className="h-4 w-12 rounded bg-slate-200/80 dark:bg-slate-800" />
      </div>

      <div className="mt-2.5 space-y-2 min-h-[2.6rem]">
        <div className="h-4 w-full rounded bg-slate-200/80 dark:bg-slate-800" />
        <div className="h-4 w-2/3 rounded bg-slate-200/80 dark:bg-slate-800" />
      </div>

      <div className="mt-2.5 flex items-center gap-2">
        <div className="h-6 w-16 rounded bg-slate-200/80 dark:bg-slate-800" />
        <div className="h-4 w-12 rounded bg-slate-200/80 dark:bg-slate-800" />
      </div>

      <div className="mt-auto pt-4">
        <div className="h-10 w-full rounded-xl bg-slate-200/80 dark:bg-slate-800" />
      </div>
    </div>
  );
}
