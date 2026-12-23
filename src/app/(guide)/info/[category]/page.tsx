import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronRight, Map as MapIcon } from "lucide-react";
import { PageTransition } from "@/components/PageTransition";
import { PageHeader } from "@/components/nav/PageHeader";
import { CoverCard, PhotoFrame } from "@/components/guide/Cards";
import { Footer } from "@/components/Footer";
import { CategoryGlyph, subcategoryIcons } from "@/components/icons";
import { btn, container } from "@/components/ui";
import { categoryCover, getCategories, getCategory, isPlaceCategory, subcategoryCover, subcategoryHref } from "@/lib/guidebook";

export function generateStaticParams() {
  return getCategories().map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/info/[category]">): Promise<Metadata> {
  const { category } = await params;
  return { title: getCategory(category)?.title ?? "Guide" };
}

export default async function CategoryPage({ params }: PageProps<"/info/[category]">) {
  const { category: slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();
  if (category.subcategories.length === 1) redirect(subcategoryHref(category, category.subcategories[0]));

  const places = isPlaceCategory(category);
  const placeCount = category.subcategories.reduce((n, s) => n + s.topics.length, 0);

  return (
    <PageTransition>
      <PageHeader title={category.title} backHref="/info" share={category.title} overlay />

      <div className="lg:mx-auto lg:max-w-[1120px] lg:px-10 lg:pt-8">
        <PhotoFrame
          image={categoryCover(category)}
          aspect="aspect-[4/3] md:aspect-[21/9]"
          rounded="lg:rounded-3xl"
          sizes="(min-width: 1120px) 1040px, 100vw"
          priority
        />
      </div>

      <div className={`${container} relative z-10 -mt-6 rounded-t-[28px] bg-white pt-7 lg:mt-0 lg:rounded-none lg:pt-8`}>
        <nav aria-label="Breadcrumb" className="mb-2 hidden text-[14px] text-muted lg:block">
          <Link href="/info" className="hover:text-ink hover:underline">
            Guide
          </Link>
        </nav>
        <h1 className="text-[28px] font-bold leading-tight tracking-[-0.02em] md:text-[36px]">{category.title}</h1>
        <p className="mt-1.5 text-[16px] text-muted">
          {places ? `${placeCount} hand-picked places in ${category.subcategories.length} collections` : `${category.subcategories.length} sections`}
        </p>

        <div data-hide-for={category.hiddenForSources.join(" ") || undefined}>
          {places ? (
            <>
              <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
                {category.subcategories.map((s) => (
                  <li key={s.id}>
                    <CoverCard
                      href={subcategoryHref(category, s)}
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
                <MapIcon className="size-[18px]" aria-hidden /> Open the map
              </Link>
            </>
          ) : (
            <ul className="mt-6 divide-y divide-line">
              {category.subcategories.map((s) => {
                const Icon = subcategoryIcons[s.slug];
                return (
                  <li key={s.id}>
                    <Link href={subcategoryHref(category, s)} className="group flex items-center gap-4 py-4">
                      <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand-dark">
                        {Icon ? <Icon className="size-[22px]" strokeWidth={1.6} aria-hidden /> : <CategoryGlyph icon={category.icon} className="size-[22px]" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[16px] font-semibold group-hover:underline">{s.title}</span>
                        <span className="mt-0.5 block truncate text-[14px] text-muted">
                          {s.topics.map((t) => t.title).join(" · ")}
                        </span>
                      </span>
                      <ChevronRight className="size-5 shrink-0 text-faint" aria-hidden />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
      <Footer />
    </PageTransition>
  );
}
