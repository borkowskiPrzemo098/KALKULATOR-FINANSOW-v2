"use client";

import { TrashIcon } from "@/components/icons";

export default function RecurringRow({
  active,
  onToggle,
  onRemove,
}: {
  active: boolean;
  onToggle: () => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <button
        onClick={onToggle}
        aria-pressed={active}
        aria-label={active ? "Wyłącz regułę" : "Włącz regułę"}
        className={`rounded-full border px-3 py-1 text-xs font-medium ${
          active
            ? "border-accent/40 bg-accent/15 text-accent-strong"
            : "border-border-strong text-ink-faint"
        }`}
      >
        {active ? "Aktywna" : "Wstrzymana"}
      </button>
      <button
        onClick={onRemove}
        className="rounded-md p-1.5 text-ink-faint hover:bg-negative/10 hover:text-negative-strong"
        aria-label="Usuń regułę"
      >
        <TrashIcon className="h-4 w-4" />
      </button>
    </div>
  );
}
