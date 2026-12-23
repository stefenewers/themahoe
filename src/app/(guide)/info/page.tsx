import type { Metadata } from "next";
import { AppHeader } from "@/components/AppHeader";
import { CategoryGrid } from "@/components/info/CategoryGrid";
import { SubcategoryView } from "@/components/info/SubcategoryView";
import { getCategories, getNavTree } from "@/lib/guidebook";

export const metadata: Metadata = { title: "Info" };

export default function InfoPage() {
  const [first] = getCategories();
  return (
    <>
      <div className="desk:hidden">
        <AppHeader />
        <CategoryGrid categories={getNavTree()} />
      </div>
      <div className="hidden desk:block">
        <SubcategoryView category={first} sub={first.subcategories[0]} showBack={false} />
      </div>
    </>
  );
}
