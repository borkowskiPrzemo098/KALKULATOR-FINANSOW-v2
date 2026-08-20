import { MarkIcon } from "@/components/icons";

// Panel admina ma własny <header>/<main> (nie dzieli layoutu z (app)) —
// szkielet odtwarza tę samą ramę, żeby przejście nie "skakało".
export default function AdminUsersLoading() {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-2.5 text-ink">
            <MarkIcon className="h-5 w-5 text-accent" />
            <span className="font-display font-semibold tracking-tight text-lg">
              Kalkulator Finansów
            </span>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10 pb-28 sm:pb-10">
        <div className="animate-pulse space-y-6">
          <div className="h-8 w-48 rounded bg-surface-hover" />
          <div className="rounded-2xl border border-border bg-canvas-raised">
            <div className="border-b border-border px-6 py-5">
              <div className="h-4 w-56 rounded bg-surface-hover" />
            </div>
            <div className="divide-y divide-border">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex items-center justify-between gap-4 px-6 py-4">
                  <div className="space-y-1.5">
                    <div className="h-3 w-32 rounded bg-surface-hover" />
                    <div className="h-2.5 w-20 rounded bg-surface-hover" />
                  </div>
                  <div className="h-7 w-32 rounded-full bg-surface-hover" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
