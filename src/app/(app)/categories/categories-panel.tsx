"use client";

import { useState } from "react";
import { CategoryIcon } from "@/components/icons";
import CategoryForm from "./category-form";
import DeleteCategoryButton from "./delete-category-button";
import LimitEditor from "./limit-editor";

export type CategoryData = {
  id: string;
  name: string;
  type: string;
  icon: string;
  color: string;
  monthlyLimit: number | null;
};

/**
 * Dodawanie, limit budżetu i usuwanie kategorii są optymistyczne — lista
 * aktualizuje się w tej samej klatce co kliknięcie, sieć synchronizuje się
 * w tle (patrz DashboardPanel po ten sam wzorzec dla transakcji).
 */
export default function CategoriesPanel({ initialCategories }: { initialCategories: CategoryData[] }) {
  const [categories, setCategories] = useState(initialCategories);

  function optimisticAdd(c: CategoryData): string {
    setCategories((prev) => [...prev, c]);
    return c.id;
  }

  function confirmAdd(tempId: string, real: CategoryData) {
    setCategories((prev) => prev.map((c) => (c.id === tempId ? real : c)));
  }

  function failAdd(tempId: string) {
    setCategories((prev) => prev.filter((c) => c.id !== tempId));
  }

  function setLimit(id: string, limit: number | null) {
    const previous = categories.find((c) => c.id === id) ?? null;
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, monthlyLimit: limit } : c)));

    fetch(`/api/categories/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ monthlyLimit: limit }),
    }).catch(() => {
      if (previous) setCategories((prev) => prev.map((c) => (c.id === id ? previous : c)));
    });
  }

  function remove(id: string) {
    const previous = categories.find((c) => c.id === id) ?? null;
    const previousIndex = categories.findIndex((c) => c.id === id);
    setCategories((prev) => prev.filter((c) => c.id !== id));

    fetch(`/api/categories/${id}`, { method: "DELETE" }).catch(() => {
      if (previous) {
        setCategories((prev) => [...prev.slice(0, previousIndex), previous, ...prev.slice(previousIndex)]);
      }
    });
  }

  const expense = categories.filter((c) => c.type === "expense");
  const income = categories.filter((c) => c.type === "income");

  return (
    <>
      <div className="elevated rounded-2xl border border-border bg-canvas-raised p-6">
        <h2 className="font-display font-semibold tracking-tight text-xl text-ink">Nowa kategoria</h2>
        <div className="mt-5">
          <CategoryForm onOptimisticAdd={optimisticAdd} onConfirmed={confirmAdd} onFailed={failAdd} />
        </div>
      </div>

      {[
        { title: "Wydatki", list: expense, withLimit: true },
        { title: "Przychody", list: income, withLimit: false },
      ].map(({ title, list, withLimit }) => (
        <div key={title} className="elevated rounded-2xl border border-border bg-canvas-raised">
          <h2 className="border-b border-border px-6 py-5 font-display font-semibold tracking-tight text-xl text-ink">
            {title}
          </h2>
          {list.length === 0 ? (
            <p className="px-6 py-8 text-center text-sm text-ink-faint">
              Brak kategorii {title === "Wydatki" ? "wydatków" : "przychodów"}.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {list.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-4 px-6 py-3.5">
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                      style={{ backgroundColor: `${c.color}26`, color: c.color }}
                    >
                      <CategoryIcon icon={c.icon} className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm text-ink">{c.name}</p>
                      {withLimit && (
                        <LimitEditor
                          initialLimit={c.monthlyLimit}
                          onSave={(limit) => setLimit(c.id, limit)}
                        />
                      )}
                    </div>
                  </div>
                  <DeleteCategoryButton onRemove={() => remove(c.id)} />
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </>
  );
}
