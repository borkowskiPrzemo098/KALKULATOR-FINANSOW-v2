/**
 * Szkielet dashboardu — Next.js pokazuje go NATYCHMIAST (statyczny shell,
 * prefetchowany razem z linkiem nawigacji) w momencie kliknięcia zakładki
 * albo zmiany filtra okresu (PeriodSwitcher), zanim jeszcze dane zdążą
 * przyjść z serwera/bazy. Bez tego pliku Next czekał w miejscu na pełną
 * odpowiedź serwera — kliknięcie "zawieszało się" na czas zapytań do bazy.
 * To jest właściwa poprawka na odczuwalne opóźnienie przy przełączaniu
 * zakładek i filtrowaniu (w odróżnieniu od dodawania/edycji transakcji,
 * które i tak działa optymistycznie w DashboardPanel).
 */
export default function DashboardLoading() {
  return (
    <div className="space-y-10 animate-pulse">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="h-9 w-48 rounded-full bg-surface-hover" />
        <div className="h-8 w-40 rounded-full bg-surface-hover" />
      </div>

      <div className="grid divide-y divide-border rounded-2xl border border-border bg-canvas-raised sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {[0, 1, 2].map((i) => (
          <div key={i} className="p-6">
            <div className="h-3 w-20 rounded bg-surface-hover" />
            <div className="mt-3 h-8 w-28 rounded bg-surface-hover" />
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-border bg-canvas-raised p-6">
        <div className="h-6 w-48 rounded bg-surface-hover" />
        <div className="mt-6 h-[220px] w-[220px] rounded-full bg-surface-hover" />
      </div>

      <div className="rounded-2xl border border-border bg-canvas-raised">
        <div className="border-b border-border px-6 py-5">
          <div className="h-6 w-56 rounded bg-surface-hover" />
        </div>
        <div className="divide-y divide-border">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center justify-between gap-4 px-6 py-3.5">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 shrink-0 rounded-full bg-surface-hover" />
                <div className="space-y-1.5">
                  <div className="h-3 w-32 rounded bg-surface-hover" />
                  <div className="h-2.5 w-20 rounded bg-surface-hover" />
                </div>
              </div>
              <div className="h-4 w-16 rounded bg-surface-hover" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
