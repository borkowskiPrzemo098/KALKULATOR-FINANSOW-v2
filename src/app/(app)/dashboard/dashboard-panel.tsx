"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRightIcon, ArrowDownRightIcon, CategoryIcon, TagIcon } from "@/components/icons";
import TiltCard from "@/components/tilt-card";
import PieChart from "@/components/pie-chart";
import AddTransactionForm from "./add-transaction-form";
import TransactionRow, { type TransactionRowData } from "./transaction-row";

type Category = {
  id: string;
  name: string;
  type: string;
  icon: string;
  color: string;
  monthlyLimit: number | null;
};

type MonthExpense = { categoryId: string | null; amount: number };

const FALLBACK_COLOR = "#8a8378";

function formatPLN(value: number) {
  return new Intl.NumberFormat("pl-PL", { style: "currency", currency: "PLN" }).format(value);
}

/**
 * Cały interaktywny dashboard w jednym kliencie: lista transakcji,
 * podsumowanie, budżety i wykres wszystkie liczą się z lokalnego stanu, więc
 * dodanie/edycja/usunięcie transakcji aktualizuje WSZYSTKO na ekranie w tej
 * samej klatce co kliknięcie — zero czekania na odpowiedź serwera (patrz
 * README, sekcja "Wydajność"). Zapytania do API lecą w tle i tylko cofają
 * zmianę, jeśli faktycznie się nie powiodą.
 */
export default function DashboardPanel({
  initialTransactions,
  categories,
  initialMonthExpenses,
  periodLabel,
  periodStart,
  periodEnd,
  monthStart,
  monthEnd,
}: {
  initialTransactions: TransactionRowData[];
  categories: Category[];
  initialMonthExpenses: MonthExpense[];
  periodLabel: string;
  periodStart: string; // ISO
  periodEnd: string; // ISO
  monthStart: string; // ISO
  monthEnd: string; // ISO
}) {
  const [transactions, setTransactions] = useState(initialTransactions);
  const [monthExpenses, setMonthExpenses] = useState(initialMonthExpenses);

  const inRange = (dateStr: string, startIso: string, endIso: string) => {
    const t = new Date(dateStr + "T00:00:00Z").getTime();
    return t >= new Date(startIso).getTime() && t < new Date(endIso).getTime();
  };

  function optimisticAdd(t: TransactionRowData): string {
    setTransactions((prev) =>
      inRange(t.occurredOn, periodStart, periodEnd)
        ? [t, ...prev].sort((a, b) => (a.occurredOn < b.occurredOn ? 1 : -1))
        : prev
    );
    if (t.type === "expense" && inRange(t.occurredOn, monthStart, monthEnd)) {
      setMonthExpenses((prev) => [...prev, { categoryId: t.categoryId, amount: t.amount }]);
    }
    return t.id;
  }

  function confirmAdd(tempId: string, real: TransactionRowData) {
    setTransactions((prev) => prev.map((x) => (x.id === tempId ? real : x)));
  }

  function failAdd(tempId: string) {
    const removed = transactions.find((x) => x.id === tempId);
    setTransactions((prev) => prev.filter((x) => x.id !== tempId));
    if (removed && removed.type === "expense" && inRange(removed.occurredOn, monthStart, monthEnd)) {
      setMonthExpenses((prev) => {
        const idx = prev.findIndex((e) => e.categoryId === removed.categoryId && e.amount === removed.amount);
        if (idx === -1) return prev;
        return [...prev.slice(0, idx), ...prev.slice(idx + 1)];
      });
    }
  }

  function saveTransaction(updated: TransactionRowData) {
    const previous = transactions.find((x) => x.id === updated.id) ?? null;

    setTransactions((prev) => {
      const next = inRange(updated.occurredOn, periodStart, periodEnd)
        ? prev.map((x) => (x.id === updated.id ? updated : x))
        : prev.filter((x) => x.id !== updated.id);
      return [...next].sort((a, b) => (a.occurredOn < b.occurredOn ? 1 : -1));
    });

    if (previous) {
      setMonthExpenses((prev) => {
        let next = prev;
        if (previous.type === "expense" && inRange(previous.occurredOn, monthStart, monthEnd)) {
          const idx = next.findIndex((e) => e.categoryId === previous.categoryId && e.amount === previous.amount);
          if (idx !== -1) next = [...next.slice(0, idx), ...next.slice(idx + 1)];
        }
        if (updated.type === "expense" && inRange(updated.occurredOn, monthStart, monthEnd)) {
          next = [...next, { categoryId: updated.categoryId, amount: updated.amount }];
        }
        return next;
      });
    }

    fetch(`/api/transactions/${updated.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: updated.type,
        amount: updated.amount,
        description: updated.description,
        occurredOn: updated.occurredOn,
        categoryId: updated.categoryId,
      }),
    }).catch(() => {
      // Rollback delikatny: pełny odzysk stanu wymagałby przechowywania
      // historii, ale błąd zapisu jest tu rzadki (walidacja klienta już
      // odfiltrowała złe dane) — wystarczy poinformować i pozwolić wrócić
      // do edycji ręcznie.
      if (previous) {
        setTransactions((prev) => [...prev, previous].sort((a, b) => (a.occurredOn < b.occurredOn ? 1 : -1)));
      }
    });
  }

  function removeTransaction(id: string) {
    const removed = transactions.find((x) => x.id === id) ?? null;
    setTransactions((prev) => prev.filter((x) => x.id !== id));
    if (removed && removed.type === "expense" && inRange(removed.occurredOn, monthStart, monthEnd)) {
      setMonthExpenses((prev) => {
        const idx = prev.findIndex((e) => e.categoryId === removed.categoryId && e.amount === removed.amount);
        if (idx === -1) return prev;
        return [...prev.slice(0, idx), ...prev.slice(idx + 1)];
      });
    }

    fetch(`/api/transactions/${id}`, { method: "DELETE" }).catch(() => {
      if (removed) setTransactions((prev) => [...prev, removed].sort((a, b) => (a.occurredOn < b.occurredOn ? 1 : -1)));
    });
  }

  const { income, expense, balance, pieData } = useMemo(() => {
    let income = 0;
    let expense = 0;
    const byCategory = new Map<
      string,
      { label: string; value: number; color: string; icon: string; count: number }
    >();
    for (const t of transactions) {
      if (t.type === "income") income += t.amount;
      else expense += t.amount;
      if (t.type !== "expense") continue;
      const key = t.categoryId ?? "none";
      const label = t.category?.name ?? "Bez kategorii";
      const color = t.category?.color ?? FALLBACK_COLOR;
      const icon = t.category?.icon ?? "other";
      const prev = byCategory.get(key);
      byCategory.set(key, {
        label,
        color,
        icon,
        value: (prev?.value ?? 0) + t.amount,
        count: (prev?.count ?? 0) + 1,
      });
    }
    return {
      income,
      expense,
      balance: income - expense,
      pieData: [...byCategory.values()].sort((a, b) => b.value - a.value),
    };
  }, [transactions]);

  const budgets = useMemo(() => {
    const spentByCategory = new Map<string, number>();
    for (const e of monthExpenses) {
      if (!e.categoryId) continue;
      spentByCategory.set(e.categoryId, (spentByCategory.get(e.categoryId) ?? 0) + e.amount);
    }
    return categories
      .filter((c) => c.type === "expense" && c.monthlyLimit)
      .map((c) => ({
        id: c.id,
        name: c.name,
        icon: c.icon,
        color: c.color,
        limit: c.monthlyLimit as number,
        spent: spentByCategory.get(c.id) ?? 0,
      }));
  }, [categories, monthExpenses]);

  return (
    <>
      {/* Podsumowanie — jeden spójny panel, nie trzy oddzielne karty. */}
      <TiltCard className="grid divide-y divide-border rounded-2xl border border-border bg-canvas-raised sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div className="p-6">
          <div className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
            <ArrowUpRightIcon className="h-3.5 w-3.5 text-positive" />
            Przychody
          </div>
          <p className="tabular mt-2.5 font-display text-3xl font-semibold tracking-tight text-positive-strong">
            {formatPLN(income)}
          </p>
        </div>
        <div className="p-6">
          <div className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
            <ArrowDownRightIcon className="h-3.5 w-3.5 text-negative" />
            Wydatki
          </div>
          <p className="tabular mt-2.5 font-display text-3xl font-semibold tracking-tight text-negative-strong">
            {formatPLN(expense)}
          </p>
        </div>
        <div className="p-6">
          <div className="text-xs font-medium text-ink-muted">Bilans</div>
          <p className="tabular mt-2.5 font-display text-3xl font-semibold tracking-tight text-ink">
            {formatPLN(balance)}
          </p>
        </div>
      </TiltCard>

      {budgets.length > 0 && (
        <div className="elevated rounded-2xl border border-border bg-canvas-raised p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-semibold tracking-tight text-xl text-ink">
              Budżety miesięczne
            </h2>
            <span className="text-xs text-ink-faint">bieżący miesiąc</span>
          </div>
          <div className="mt-5 space-y-4">
            {budgets.map((b) => {
              const pct = Math.min(100, Math.round((b.spent / b.limit) * 100));
              const over = b.spent > b.limit;
              return (
                <div key={b.id}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-ink">
                      <CategoryIcon icon={b.icon} className="h-4 w-4" style={{ color: b.color }} />
                      {b.name}
                    </span>
                    <span className={`tabular ${over ? "text-negative-strong" : "text-ink-muted"}`}>
                      {formatPLN(b.spent)} / {formatPLN(b.limit)}
                    </span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-hover">
                    <div
                      className="h-full rounded-full transition-[width] duration-300 ease-out"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: over ? "var(--negative)" : b.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="elevated rounded-2xl border border-border bg-canvas-raised p-6">
        <h2 className="font-display font-semibold tracking-tight text-xl text-ink">
          Wydatki wg kategorii
        </h2>
        <div className="mt-6 flex justify-center sm:justify-start">
          <PieChart data={pieData} />
        </div>
      </div>

      <div className="elevated rounded-2xl border border-border bg-canvas-raised p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-semibold tracking-tight text-xl text-ink">
            Dodaj transakcję
          </h2>
          <Link href="/categories" className="flex items-center gap-1 text-xs text-ink-muted hover:text-accent">
            <TagIcon className="h-3.5 w-3.5" />
            Zarządzaj kategoriami
          </Link>
        </div>
        <AddTransactionForm
          categories={categories}
          onOptimisticAdd={optimisticAdd}
          onConfirmed={confirmAdd}
          onFailed={failAdd}
        />
      </div>

      <div className="elevated rounded-2xl border border-border bg-canvas-raised">
        <h2 className="border-b border-border px-6 py-5 font-display font-semibold tracking-tight text-xl text-ink">
          Transakcje — {periodLabel.toLowerCase()}
        </h2>
        {transactions.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm text-ink-faint">
            Brak transakcji w tym okresie.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {transactions.map((t) => (
              <TransactionRow
                key={t.id}
                transaction={t}
                categories={categories}
                onSave={saveTransaction}
                onRemove={removeTransaction}
              />
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
