import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SubcategoryView } from "@/components/info/SubcategoryView";
import { getCategories, getSubcategory } from "@/lib/guidebook";

export function generateStaticParams() {
  return getCategories().flatMap((c) => c.subcategories.map((s) => ({ category: c.slug, sub: s.slug })));
}

export async function generateMetadata({ params }: PageProps<"/info/[category]/[sub]">): Promise<Metadata> {
  const { category, sub } = await params;
  const found = getSubcategory(category, sub);
  return { title: found ? found.sub.title : "Info" };
}

export default async function SubcategoryPage({ params }: PageProps<"/info/[category]/[sub]">) {
  const { category, sub } = await params;
  const found = getSubcategory(category, sub);
  if (!found) notFound();
  return <SubcategoryView category={found.category} sub={found.sub} />;
}
