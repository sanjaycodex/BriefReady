export function AnalysisSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Analysing request"
      className="mx-auto max-w-[1440px] space-y-4 px-4 py-5 sm:px-6 lg:px-8"
    >
      <div className="h-14 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-700/80 dark:bg-[#101924]" />
      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-12">
        <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white p-5 xl:col-span-4 dark:border-slate-700/80 dark:bg-[#101924]" />
        <div className="space-y-2.5 xl:col-span-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700/80 dark:bg-[#101924]"
            />
          ))}
        </div>
        <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-2 xl:col-span-4 dark:border-slate-700/80 dark:bg-[#101924]" />
      </div>
    </div>
  );
}
