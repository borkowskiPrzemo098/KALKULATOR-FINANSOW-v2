"use client";

import { useState } from "react";
import { TrashIcon } from "@/components/icons";

export default function DeleteUserButton({
  displayName,
  isSelf,
  onRemove,
}: {
  displayName: string;
  isSelf: boolean;
  onRemove: () => Promise<string | null>;
}) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (isSelf) return null;

  async function handleDelete() {
    setError(null);
    const message = await onRemove();
    if (message) setError(message);
  }

  if (!confirming) {
    return (
      <button
        onClick={() => setConfirming(true)}
        className="rounded-md p-1.5 text-ink-faint hover:bg-negative/10 hover:text-negative-strong"
        aria-label={`Usuń konto ${displayName}`}
      >
        <TrashIcon className="h-4 w-4" />
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      {error && <span className="text-xs text-negative-strong">{error}</span>}
      <span className="text-xs text-ink-muted">Na pewno usunąć?</span>
      <button
        onClick={handleDelete}
        className="rounded-md bg-negative px-2.5 py-1 text-xs font-semibold text-white hover:bg-negative-strong"
      >
        Usuń konto
      </button>
      <button
        onClick={() => setConfirming(false)}
        className="text-xs text-ink-faint hover:text-ink-muted"
      >
        Anuluj
      </button>
    </div>
  );
}
