export function CalendarSkeleton() {
  return (
    <div
      role="status"
      aria-label="Carregando calendário"
      className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12"
    >
      <span className="sr-only">Carregando calendário...</span>

      <div className="rounded-lg border border-border bg-surface-card p-4 sm:p-5 lg:col-span-8">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="space-y-2">
            <div className="h-6 w-44 animate-pulse rounded-md bg-surface-secondary" />
            <div className="h-3 w-24 animate-pulse rounded-md bg-surface-secondary/70" />
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-8 w-8 animate-pulse rounded-lg bg-surface-secondary" />
            <div className="h-8 w-8 animate-pulse rounded-lg bg-surface-secondary" />
          </div>
        </div>

        <div className="mb-2 grid grid-cols-7 gap-1.5">
          {Array.from({ length: 7 }, (_, index) => (
            <div
              key={index}
              className="mx-auto h-2.5 w-8 animate-pulse rounded-sm bg-surface-secondary/70"
            />
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: 35 }, (_, index) => (
            <div
              key={index}
              className="min-h-[78px] animate-pulse rounded-lg border border-border-subtle/60 bg-surface-input/50 sm:min-h-[100px]"
            />
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-border bg-surface-card p-5 lg:col-span-4">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 animate-pulse rounded-lg bg-surface-secondary" />
          <div className="space-y-2">
            <div className="h-3 w-20 animate-pulse rounded-md bg-surface-secondary/70" />
            <div className="h-5 w-40 animate-pulse rounded-md bg-surface-secondary" />
          </div>
        </div>

        <div className="mt-5 space-y-2">
          <div className="h-3 w-full animate-pulse rounded-md bg-surface-secondary/70" />
          <div className="h-1.5 w-full animate-pulse rounded-md bg-surface-secondary" />
        </div>

        <div className="mt-5 space-y-3">
          {Array.from({ length: 3 }, (_, index) => (
            <div
              key={index}
              className="h-28 animate-pulse rounded-lg border border-border-subtle/60 bg-surface-input/50"
            />
          ))}
        </div>
      </div>
    </div>
  );
}