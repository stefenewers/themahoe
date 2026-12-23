import type { Metadata } from "next";
import { Suspense } from "react";
import { AppHeader } from "@/components/AppHeader";
import { SearchView } from "@/components/search/SearchView";

export const metadata: Metadata = { title: "Search" };

export default function SearchPage() {
  return (
    <>
      <AppHeader />
      <Suspense fallback={null}>
        <SearchView />
      </Suspense>
    </>
  );
}
