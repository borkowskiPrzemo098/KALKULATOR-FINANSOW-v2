import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { RepeatIcon } from "@/components/icons";
import RecurringPanel from "./recurring-panel";

export default async function RecurringPage() {
  const session = await getSession();
  if (!session) return null;

  const [rules, categories] = await Promise.all([
    prisma.recurringTransaction.findMany({
      where: { userId: session.userId },
      include: { category: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({
      where: { userId: session.userId },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  return (
    <div className="space-y-10">
      <div className="flex items-center gap-2 text-ink">
        <RepeatIcon className="h-5 w-5 text-accent" />
        <h1 className="font-display font-semibold tracking-tight text-2xl">Transakcje cykliczne</h1>
      </div>

      <RecurringPanel
        initialRules={rules.map((r) => ({
          id: r.id,
          type: r.type,
          amount: Number(r.amount),
          description: r.description,
          categoryId: r.categoryId,
          category: r.category ? { icon: r.category.icon, color: r.category.color, name: r.category.name } : null,
          dayOfMonth: r.dayOfMonth,
          active: r.active,
        }))}
        categories={categories.map((c) => ({
          id: c.id,
          name: c.name,
          type: c.type,
          icon: c.icon,
          color: c.color,
        }))}
      />
    </div>
  );
}
