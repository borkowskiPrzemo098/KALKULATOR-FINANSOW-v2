"use client";

import { useState } from "react";
import { ArrowUpRightIcon, ArrowDownRightIcon, CategoryIcon } from "@/components/icons";
import RecurringForm from "./recurring-form";
import RecurringRow from "./recurring-row";

export type RecurringRuleData = {
  id: string;
  type: string;
  amount: number;
  description: string | null;
  categoryId: string | null;
  category: { icon: string; color: string; name: string } | null;
  dayOfMonth: number;
  active: boolean;
};

type Category = { id: string; name: string; type: string; icon: string; color: string };

function formatPLN(value: number) {
  return new Intl.NumberFormat("pl-PL", { style: "currency", currency: "PLN" }).format(value);
}

export default function RecurringPanel({
  initialRules,
  categories,
}: {
  initialRules: RecurringRuleData[];
  categories: Category[];
}) {
  const [rules, setRules] = useState(initialRules);

  function optimisticAdd(r: RecurringRuleData): string {
    setRules((prev) => [r, ...prev]);
    return r.id;
  }

  function confirmAdd(tempId: string, real: RecurringRuleData) {
    setRules((prev) => prev.map((r) => (r.id === tempId ? real : r)));
  }

  function failAdd(tempId: string) {
    setRules((prev) => prev.filter((r) => r.id !== tempId));
  }

  function toggle(id: string) {
    const previous = rules.find((r) => r.id === id) ?? null;
    if (!previous) return;
    const nextActive = !previous.active;
    setRules((prev) => prev.map((r) => (r.id === id ? { ...r, active: nextActive } : r)));

    fetch(`/api/recurring/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: nextActive }),
    }).catch(() => {
      setRules((prev) => prev.map((r) => (r.id === id ? { ...r, active: previous.active } : r)));
    });
  }

  function remove(id: string) {
    const previous = rules.find((r) => r.id === id) ?? null;
    const previousIndex = rules.findIndex((r) => r.id === id);
    setRules((prev) => prev.filter((r) => r.id !== id));

    fetch(`/api/recurring/${id}`, { method: "DELETE" }).catch(() => {
      if (previous) setRules((prev) => [...prev.slice(0, previousIndex), previous, ...prev.slice(previousIndex)]);
    });
  }

  return (
    <>
      <div className="elevated rounded-2xl border border-border bg-canvas-raised p-6">
        <h2 className="font-display font-semibold tracking-tight text-xl text-ink">Nowa reguła</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Powtarza się co miesiąc, tego samego dnia — np. czynsz, subskrypcje, wypłata.
        </p>
        <div className="mt-5">
          <RecurringForm categories={categories} onOptimisticAdd={optimisticAdd} onConfirmed={confirmAdd} onFailed={failAdd} />
        </div>
      </div>

      <div className="elevated rounded-2xl border border-border bg-canvas-raised">
        <h2 className="border-b border-border px-6 py-5 font-display font-semibold tracking-tight text-xl text-ink">
          Aktywne reguły
        </h2>
        {rules.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm text-ink-faint">
            Brak transakcji cyklicznych. Dodaj pierwszą powyżej.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {rules.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-4 px-6 py-3.5">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                    style={{
                      backgroundColor: r.category ? `${r.category.color}26` : undefined,
                      color: r.category?.color,
                    }}
                  >
                    {r.category ? (
                      <CategoryIcon icon={r.category.icon} className="h-4 w-4" />
                    ) : r.type === "income" ? (
                      <ArrowUpRightIcon className="h-4 w-4 text-positive" />
                    ) : (
                      <ArrowDownRightIcon className="h-4 w-4 text-negative" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm text-ink">
                      {r.description || "(bez opisu)"}
                    </p>
                    <p className="text-xs text-ink-faint">co miesiąc, {r.dayOfMonth}. dnia</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`tabular text-sm font-medium ${
                      r.type === "income" ? "text-positive-strong" : "text-negative-strong"
                    }`}
                  >
                    {r.type === "income" ? "+" : "−"}
                    {formatPLN(r.amount)}
                  </span>
                  <RecurringRow active={r.active} onToggle={() => toggle(r.id)} onRemove={() => remove(r.id)} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
