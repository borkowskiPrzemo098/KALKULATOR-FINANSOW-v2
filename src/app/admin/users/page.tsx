import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { MarkIcon, ShieldIcon } from "@/components/icons";
import MobileNav from "@/components/mobile-nav";
import UsersPanel from "./users-panel";

export default async function AdminUsersPage() {
  const admin = await requireAdmin();
  if (!admin) {
    redirect("/dashboard");
  }

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, username: true, displayName: true, isAdmin: true },
  });

  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-5">
          <Link href="/dashboard" className="flex items-center gap-2.5 text-ink">
            <MarkIcon className="h-5 w-5 text-accent" />
            <span className="font-display font-semibold tracking-tight text-lg">
              Kalkulator Finansów
            </span>
          </Link>
          <Link
            href="/dashboard"
            className="text-sm text-ink-muted hover:text-ink"
          >
            ← Wróć do kalkulatora
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10 pb-28 sm:pb-10">
        <div className="mb-6 flex items-center gap-2 text-ink">
          <ShieldIcon className="h-5 w-5 text-accent" />
          <h1 className="font-display font-semibold tracking-tight text-2xl">Panel admina</h1>
        </div>

        <UsersPanel initialUsers={users} adminUserId={admin.userId} />
      </main>
      <MobileNav isAdmin />
    </div>
  );
}
