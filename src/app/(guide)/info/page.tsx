import type { Metadata } from "next";
import Link from "next/link";
import { Map as MapIcon } from "lucide-react";
import { PageTransition } from "@/components/PageTransition";
import { PageHeader } from "@/components/nav/PageHeader";
import { CoverCard } from "@/components/guide/Cards";
import { Divider, SectionHeading } from "@/components/home/Sections";
import { Footer } from "@/components/Footer";
import { btn, container } from "@/components/ui";
import { property } from "@/config/property";
import { categoryCover, categoryHref, getCategories, getLocalArea, isPlaceCategory, subcategoryCover, subcategoryHref } from "@/lib/guidebook";

export const metadata: Metadata = { title: "Guide" };

export default function InfoPage() {
  const categories = getCategories().filter((c) => !isPlaceCategory(c));
  const local = getLocalArea();

  return (
    <PageTransition>
      <PageHeader title="Guide" share="The Mahoe guest guide" />
      <div className={`${container} pt-4 lg:pt-10`}>
        <h1 className="text-[30px] font-bold leading-tight tracking-[-0.02em] md:text-[36px]">Your stay guide</h1>
        <p className="mt-2 max-w-[560px] text-[16px] text-muted">
          Everything for Unit 501 at {property.building}, from your arrival to check-out.
        </p>

        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
          {categories.map((c) => (
            <li key={c.id} data-hide-for={c.hiddenForSources.join(" ") || undefined}>
              <CoverCard
                href={categoryHref(c)}
                title={c.title}
                subtitle={
                  c.subcategories.length > 1
                    ? `${c.subcategories.length} sections`
                    : `${c.subcategories[0].topics.length} ${c.subcategories[0].topics.length === 1 ? "topic" : "topics"}`
                }
                image={categoryCover(c)}
                fallbackIcon={c.icon}
                aspect="aspect-square"
                sizes="(min-width: 1024px) 260px, (min-width: 768px) 30vw, 46vw"
              />
            </li>
          ))}
        </ul>

        {local && (
          <>
            <Divider />
            <section aria-labelledby="local-h">
              <SectionHeading title="Explore Kingston" subtitle="Our favourite places near The Onyx" href={categoryHref(local)} />
              <ul className="grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
                {local.subcategories.map((s) => (
                  <li key={s.id}>
                    <CoverCard
                      href={subcategoryHref(local, s)}
                      title={s.title}
                      subtitle={`${s.topics.length} ${s.topics.length === 1 ? "place" : "places"}`}
                      image={subcategoryCover(s)}
                      fallbackIcon={s.slug}
                      sizes="(min-width: 1024px) 260px, (min-width: 768px) 30vw, 46vw"
                    />
                  </li>
                ))}
              </ul>
              <Link href="/map" className={`${btn.secondary} mt-8 w-full md:w-auto`}>
                <MapIcon className="size-[18px]" aria-hidden /> See everything on the map
              </Link>
            </section>
          </>
        )}
      </div>
      <Footer />
    </PageTransition>
  );
}
