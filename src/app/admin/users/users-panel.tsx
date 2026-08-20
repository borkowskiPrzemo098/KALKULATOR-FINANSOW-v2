"use client";

import { useState } from "react";
import ResetPasswordForm from "./reset-password-form";
import DeleteUserButton from "./delete-user-button";

export type UserRow = { id: string; username: string; displayName: string; isAdmin: boolean };

export default function UsersPanel({
  initialUsers,
  adminUserId,
}: {
  initialUsers: UserRow[];
  adminUserId: string;
}) {
  const [users, setUsers] = useState(initialUsers);

  async function remove(id: string): Promise<string | null> {
    const res = await fetch(`/api/admin/users/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return data.error || "Nie udało się usunąć konta.";
    }
    setUsers((prev) => prev.filter((u) => u.id !== id));
    return null;
  }

  return (
    <div className="elevated rounded-2xl border border-border bg-canvas-raised">
      <h2 className="border-b border-border px-6 py-5 text-sm font-medium text-ink-muted">
        Reset hasła użytkownika
      </h2>
      <ul className="divide-y divide-border">
        {users.map((u) => (
          <li
            key={u.id}
            className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="flex items-center gap-2 text-sm font-medium text-ink">
                {u.displayName}
                {u.isAdmin && (
                  <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent-strong">
                    admin
                  </span>
                )}
              </p>
              <p className="text-xs text-ink-faint">@{u.username}</p>
            </div>
            <div className="flex items-center gap-2">
              <ResetPasswordForm userId={u.id} />
              <DeleteUserButton
                displayName={u.displayName}
                isSelf={u.id === adminUserId}
                onRemove={() => remove(u.id)}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
