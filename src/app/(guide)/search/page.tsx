import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTransition } from "@/components/PageTransition";
import { PageHeader } from "@/components/nav/PageHeader";
import { SearchView } from "@/components/search/SearchView";

export const metadata: Metadata = { title: "Search" };

export default function SearchPage() {
  return (
    <PageTransition>
      <PageHeader title="Search" />
      <Suspense fallback={null}>
        <SearchView />
      </Suspense>
    </PageTransition>
  );
}
