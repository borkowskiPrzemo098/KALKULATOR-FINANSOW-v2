export default function CategoriesLoading() {
  return (
    <div className="space-y-10 animate-pulse">
      <div className="h-8 w-40 rounded bg-surface-hover" />

      <div className="rounded-2xl border border-border bg-canvas-raised p-6">
        <div className="h-6 w-40 rounded bg-surface-hover" />
        <div className="mt-5 h-10 w-full max-w-sm rounded-lg bg-surface-hover" />
      </div>

      {[0, 1].map((section) => (
        <div key={section} className="rounded-2xl border border-border bg-canvas-raised">
          <div className="border-b border-border px-6 py-5">
            <div className="h-6 w-28 rounded bg-surface-hover" />
          </div>
          <div className="divide-y divide-border">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-center justify-between gap-4 px-6 py-3.5">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 shrink-0 rounded-full bg-surface-hover" />
                  <div className="h-3 w-32 rounded bg-surface-hover" />
                </div>
                <div className="h-6 w-6 rounded bg-surface-hover" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
