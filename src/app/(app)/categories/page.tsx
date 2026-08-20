import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TagIcon } from "@/components/icons";
import CategoriesPanel from "./categories-panel";

export default async function CategoriesPage() {
  const session = await getSession();
  if (!session) return null;

  const categories = await prisma.category.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="space-y-10">
      <div className="flex items-center gap-2 text-ink">
        <TagIcon className="h-5 w-5 text-accent" />
        <h1 className="font-display font-semibold tracking-tight text-2xl">Kategorie</h1>
      </div>

      <CategoriesPanel
        initialCategories={categories.map((c) => ({
          id: c.id,
          name: c.name,
          type: c.type,
          icon: c.icon,
          color: c.color,
          monthlyLimit: c.monthlyLimit ? Number(c.monthlyLimit) : null,
        }))}
      />
    </div>
  );
}
