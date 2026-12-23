import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AppHeader } from "@/components/AppHeader";
import { CategoryGrid } from "@/components/info/CategoryGrid";
import { SubcategoryView } from "@/components/info/SubcategoryView";
import { getCategories, getCategory, getNavTree, subcategoryHref } from "@/lib/guidebook";

export function generateStaticParams() {
  return getCategories().map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/info/[category]">): Promise<Metadata> {
  const { category } = await params;
  return { title: getCategory(category)?.title ?? "Info" };
}

/** Category with several subcategories: grid + open bottom sheet (mobile), first subcategory (desktop). */
export default async function CategoryPage({ params }: PageProps<"/info/[category]">) {
  const { category: slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();
  if (category.subcategories.length === 1) redirect(subcategoryHref(category, category.subcategories[0]));

  return (
    <>
      <div className="desk:hidden">
        <AppHeader />
        <CategoryGrid categories={getNavTree()} initialOpen={category.slug} />
      </div>
      <div className="hidden desk:block">
        <SubcategoryView category={category} sub={category.subcategories[0]} showBack={false} />
      </div>
    </>
  );
}
