"use client";

import { useState } from "react";
import type { RecurringRuleData } from "./recurring-panel";

type Category = { id: string; name: string; type: string; icon: string; color: string };

export default function RecurringForm({
  categories,
  onOptimisticAdd,
  onConfirmed,
  onFailed,
}: {
  categories: Category[];
  onOptimisticAdd: (r: RecurringRuleData) => string;
  onConfirmed: (tempId: string, real: RecurringRuleData) => void;
  onFailed: (tempId: string, message: string) => void;
}) {
  const [type, setType] = useState<"expense" | "income">("expense");
  const [error, setError] = useState<string | null>(null);

  const filtered = categories.filter((c) => c.type === type);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = e.currentTarget;
    const data = new FormData(form);

    const amount = Number(data.get("amount"));
    const description = String(data.get("description") || "") || null;
    const categoryId = String(data.get("categoryId") || "") || null;
    const dayOfMonth = Number(data.get("dayOfMonth"));

    if (!amount || amount <= 0) {
      setError("Kwota musi być większa od zera.");
      return;
    }
    if (!dayOfMonth || dayOfMonth < 1 || dayOfMonth > 28) {
      setError("Dzień miesiąca musi być między 1 a 28.");
      return;
    }

    const category = categories.find((c) => c.id === categoryId) ?? null;
    const tempId = onOptimisticAdd({
      id: `temp-${crypto.randomUUID()}`,
      type,
      amount,
      description,
      categoryId,
      category: category ? { icon: category.icon, color: category.color, name: category.name } : null,
      dayOfMonth,
      active: true,
    });

    form.reset();

    fetch("/api/recurring", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, amount, description, categoryId, dayOfMonth }),
    })
      .then(async (res) => {
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          onFailed(tempId, body.error || "Nie udało się dodać.");
          setError(body.error || "Nie udało się dodać.");
          return;
        }
        const body = await res.json();
        onConfirmed(tempId, {
          id: body.rule.id,
          type: body.rule.type,
          amount: Number(body.rule.amount),
          description: body.rule.description,
          categoryId: body.rule.categoryId,
          category: category ? { icon: category.icon, color: category.color, name: category.name } : null,
          dayOfMonth: body.rule.dayOfMonth,
          active: body.rule.active,
        });
      })
      .catch(() => {
        onFailed(tempId, "Brak połączenia — spróbuj ponownie.");
        setError("Brak połączenia — spróbuj ponownie.");
      });
  }

  return (
    <form id="recurring-form" onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-6 sm:items-end">
      <div className="sm:col-span-1">
        <label className="mb-1.5 block text-xs font-medium text-ink-muted">Typ</label>
        <select
          name="type"
          value={type}
          onChange={(e) => setType(e.target.value as "expense" | "income")}
          className="w-full rounded-lg border border-border-strong px-2.5 py-2.5 text-sm"
        >
          <option value="expense">Wydatek</option>
          <option value="income">Przychód</option>
        </select>
      </div>
      <div className="sm:col-span-1">
        <label className="mb-1.5 block text-xs font-medium text-ink-muted">Kwota</label>
        <input
          type="number" name="amount" step="0.01" min="0.01" required
          className="w-full rounded-lg border border-border-strong px-2.5 py-2.5 text-sm"
        />
      </div>
      <div className="sm:col-span-2">
        <label className="mb-1.5 block text-xs font-medium text-ink-muted">Opis</label>
        <input
          type="text" name="description" placeholder="np. Czynsz"
          className="w-full rounded-lg border border-border-strong px-2.5 py-2.5 text-sm"
        />
      </div>
      <div className="sm:col-span-1">
        <label className="mb-1.5 block text-xs font-medium text-ink-muted">Kategoria</label>
        <select name="categoryId" className="w-full rounded-lg border border-border-strong px-2.5 py-2.5 text-sm">
          <option value="">—</option>
          {filtered.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-1">
        <label className="mb-1.5 block text-xs font-medium text-ink-muted">Dzień mies.</label>
        <input
          type="number" name="dayOfMonth" min="1" max="28" required defaultValue={1}
          className="w-full rounded-lg border border-border-strong px-2.5 py-2.5 text-sm"
        />
      </div>

      {error && (
        <p className="sm:col-span-6 rounded-lg bg-negative/10 px-3 py-2 text-sm text-negative-strong">
          {error}
        </p>
      )}

      <div className="sm:col-span-6">
        <button
          type="submit"
          className="rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-accent-ink hover:bg-accent-strong"
        >
          Dodaj regułę
        </button>
      </div>
    </form>
  );
}
