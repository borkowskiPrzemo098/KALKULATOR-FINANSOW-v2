import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureRecurringGenerated } from "@/lib/recurring";
import { parsePeriodParams, getPeriodBounds, getPeriodLabel, isCurrentPeriod } from "@/lib/period";
import PeriodSwitcher from "@/components/period-switcher";
import DashboardPanel from "./dashboard-panel";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string; date?: string }>;
}) {
  const session = await getSession();
  if (!session) return null; // layout nadrzędny już przekierował

  const params = await searchParams;
  const { range, anchor } = parsePeriodParams(params);
  const { start, end } = getPeriodBounds(range, anchor);
  const periodLabel = getPeriodLabel(range, anchor);

  await ensureRecurringGenerated(session.userId);

  const now = new Date();
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const monthEnd = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));

  const [transactions, categories, monthExpenses] = await Promise.all([
    prisma.transaction.findMany({
      where: { userId: session.userId, occurredOn: { gte: start, lt: end } },
      include: { category: true },
      orderBy: [{ occurredOn: "desc" }, { createdAt: "desc" }],
      take: 200,
    }),
    prisma.category.findMany({
      where: { userId: session.userId },
      orderBy: { createdAt: "asc" },
    }),
    // Budżety miesięczne liczone zawsze od bieżącego kalendarzowego
    // miesiąca — niezależnie od wybranego okresu filtrowania powyżej.
    prisma.transaction.findMany({
      where: {
        userId: session.userId,
        type: "expense",
        occurredOn: { gte: monthStart, lt: monthEnd },
      },
      select: { amount: true, categoryId: true },
    }),
  ]);

  return (
    <div className="space-y-10">
      <PeriodSwitcher
        range={range}
        anchor={anchor}
        label={periodLabel}
        isCurrent={isCurrentPeriod(range, anchor)}
      />
      <DashboardPanel
        initialTransactions={transactions.map((t) => ({
          id: t.id,
          type: t.type,
          amount: Number(t.amount),
          description: t.description,
          occurredOn: t.occurredOn.toISOString().slice(0, 10),
          categoryId: t.categoryId,
          category: t.category
            ? { icon: t.category.icon, color: t.category.color, name: t.category.name }
            : null,
        }))}
        categories={categories.map((c) => ({
          id: c.id,
          name: c.name,
          type: c.type,
          icon: c.icon,
          color: c.color,
          monthlyLimit: c.monthlyLimit ? Number(c.monthlyLimit) : null,
        }))}
        initialMonthExpenses={monthExpenses.map((e) => ({
          categoryId: e.categoryId,
          amount: Number(e.amount),
        }))}
        periodLabel={periodLabel}
        periodStart={start.toISOString()}
        periodEnd={end.toISOString()}
        monthStart={monthStart.toISOString()}
        monthEnd={monthEnd.toISOString()}
      />
    </div>
  );
}
