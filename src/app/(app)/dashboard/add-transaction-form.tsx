"use client";

import { useState } from "react";
import { PlusIcon } from "@/components/icons";
import type { TransactionRowData } from "./transaction-row";

type Category = { id: string; name: string; type: string; icon: string; color: string };

/**
 * Optymistyczne dodawanie: transakcja pojawia się na liście NATYCHMIAST po
 * kliknięciu "Dodaj" (zanim odpowie serwer) — patrz onOptimisticAdd w
 * DashboardPanel. Zapytanie do API leci w tle; błąd cofa wpis i pokazuje
 * komunikat. To jedyny sposób, żeby telefon na wolnym łączu nie czuł
 * ani milisekundy zwłoki po tapnięciu.
 */
export default function AddTransactionForm({
  categories,
  onOptimisticAdd,
  onConfirmed,
  onFailed,
}: {
  categories: Category[];
  onOptimisticAdd: (t: TransactionRowData) => string;
  onConfirmed: (tempId: string, real: TransactionRowData) => void;
  onFailed: (tempId: string, message: string) => void;
}) {
  const [error, setError] = useState<string | null>(null);

  const expenseCategories = categories.filter((c) => c.type === "expense");
  const incomeCategories = categories.filter((c) => c.type === "income");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = e.currentTarget;
    const data = new FormData(form);

    const type = String(data.get("type"));
    const amount = Number(data.get("amount"));
    const description = String(data.get("description") || "") || null;
    const categoryId = String(data.get("categoryId") || "") || null;
    const occurredOn = String(data.get("occurred_on") || new Date().toISOString().slice(0, 10));

    if (!amount || amount <= 0) {
      setError("Kwota musi być większa od zera.");
      return;
    }

    const category = categories.find((c) => c.id === categoryId) ?? null;
    const tempId = onOptimisticAdd({
      id: `temp-${crypto.randomUUID()}`,
      type,
      amount,
      description,
      occurredOn,
      categoryId,
      category: category ? { icon: category.icon, color: category.color, name: category.name } : null,
    });

    // UI jest już zaktualizowane — formularz czyścimy od razu, żeby dało
    // się dodawać kolejne pozycje bez czekania na sieć.
    form.reset();

    fetch("/api/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, amount, description, categoryId, occurredOn }),
    })
      .then(async (res) => {
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          onFailed(tempId, body.error || "Nie udało się dodać transakcji.");
          setError(body.error || "Nie udało się dodać transakcji.");
          return;
        }
        const body = await res.json();
        onConfirmed(tempId, {
          id: body.transaction.id,
          type: body.transaction.type,
          amount: Number(body.transaction.amount),
          description: body.transaction.description,
          occurredOn: String(body.transaction.occurredOn).slice(0, 10),
          categoryId: body.transaction.categoryId,
          category: category ? { icon: category.icon, color: category.color, name: category.name } : null,
        });
      })
      .catch(() => {
        onFailed(tempId, "Brak połączenia — spróbuj ponownie.");
        setError("Brak połączenia — spróbuj ponownie.");
      });
  }

  return (
    <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-6 sm:items-end">
      <div className="sm:col-span-1">
        <label className="mb-1.5 block text-xs font-medium text-ink-muted">Typ</label>
        <select
          name="type"
          defaultValue="expense"
          className="w-full rounded-lg border border-border-strong px-2.5 py-2.5 text-sm"
        >
          <option value="expense">Wydatek</option>
          <option value="income">Przychód</option>
        </select>
      </div>
      <div className="sm:col-span-1">
        <label className="mb-1.5 block text-xs font-medium text-ink-muted">Kwota (PLN)</label>
        <input
          type="number"
          name="amount"
          step="0.01"
          min="0.01"
          required
          className="w-full rounded-lg border border-border-strong px-2.5 py-2.5 text-sm"
        />
      </div>
      <div className="sm:col-span-2">
        <label className="mb-1.5 block text-xs font-medium text-ink-muted">Opis</label>
        <input
          type="text"
          name="description"
          placeholder="np. Zakupy spożywcze"
          className="w-full rounded-lg border border-border-strong px-2.5 py-2.5 text-sm"
        />
      </div>
      <div className="sm:col-span-1">
        <label className="mb-1.5 block text-xs font-medium text-ink-muted">Kategoria</label>
        <select name="categoryId" className="w-full rounded-lg border border-border-strong px-2.5 py-2.5 text-sm">
          <option value="">—</option>
          <optgroup label="Wydatki">
            {expenseCategories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </optgroup>
          <optgroup label="Przychody">
            {incomeCategories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </optgroup>
        </select>
      </div>
      <div className="sm:col-span-1">
        <label className="mb-1.5 block text-xs font-medium text-ink-muted">Data</label>
        <input
          type="date"
          name="occurred_on"
          defaultValue={new Date().toISOString().slice(0, 10)}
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
          className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-accent-ink hover:bg-accent-strong"
        >
          <PlusIcon className="h-4 w-4" />
          Dodaj
        </button>
      </div>
    </form>
  );
}
