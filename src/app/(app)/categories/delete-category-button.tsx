"use client";

import { TrashIcon } from "@/components/icons";

export default function DeleteCategoryButton({ onRemove }: { onRemove: () => void }) {
  return (
    <button
      onClick={onRemove}
      className="rounded-md p-1.5 text-ink-faint hover:bg-negative/10 hover:text-negative-strong"
      aria-label="Usuń kategorię"
    >
      <TrashIcon className="h-4 w-4" />
    </button>
  );
}
