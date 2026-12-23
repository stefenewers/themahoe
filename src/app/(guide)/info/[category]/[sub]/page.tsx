import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Map as MapIcon } from "lucide-react";
import { PageTransition } from "@/components/PageTransition";
import { PageHeader } from "@/components/nav/PageHeader";
import { Crumbs } from "@/components/nav/Crumbs";
import { PhotoFrame, PlaceCard } from "@/components/guide/Cards";
import { PlaceActions } from "@/components/guide/PlaceActions";
import { TopicBody } from "@/components/guide/TopicBody";
import { HashFocus } from "@/components/guide/HashFocus";
import { WeatherWidget } from "@/components/guide/WeatherWidget";
import { TopicVideos } from "@/components/guide/TopicVideo";
import { WifiCard } from "@/components/home/Sections";
import { Footer } from "@/components/Footer";
import { btn, chip, container } from "@/components/ui";
import { property } from "@/config/property";
import type { Category, Subcategory } from "@/data/types";
import {
  categoryHref,
  getCategories,
  getSubcategory,
  isPlaceCategory,
  nextSubcategory,
  topicUnit,
  rewritePlaceLinks,
  subcategoryHref,
  toPlaceCard,
} from "@/lib/guidebook";
import { resolveHtml } from "@/lib/tokens";

/** Put `<!--videos-->` in a topic's HTML to show its videos there instead of at the top. */
const VIDEO_SPOT = "<!--videos-->";

export function generateStaticParams() {
  return getCategories().flatMap((c) => c.subcategories.map((s) => ({ category: c.slug, sub: s.slug })));
}

export async function generateMetadata({ params }: PageProps<"/info/[category]/[sub]">): Promise<Metadata> {
  const { category, sub } = await params;
  const found = getSubcategory(category, sub);
  return { title: found ? found.sub.title : "Guide" };
}

export default async function SubcategoryPage({ params }: PageProps<"/info/[category]/[sub]">) {
  const { category: catSlug, sub: subSlug } = await params;
  const found = getSubcategory(catSlug, subSlug);
  if (!found) notFound();
  const { category, sub } = found;
  const single = category.subcategories.length === 1;
  const backHref = single ? "/info" : categoryHref(category);
  const hideFor = category.hiddenForSources.join(" ") || undefined;

  return (
    <PageTransition>
      <PageHeader title={sub.title} backHref={backHref} share={sub.title} print={!isPlaceCategory(category)} />
      <HashFocus />
      <div className={`${container} pt-4 lg:pt-10`}>
        <Crumbs trail={[{ href: "/info", label: "Guide" }, ...(single ? [] : [{ href: categoryHref(category), label: category.title }])]} />
        <h1 className="text-[28px] font-bold leading-tight tracking-[-0.02em] md:text-[36px]">{sub.title}</h1>
        {!single && !isPlaceCategory(category) && <p className="mt-1.5 text-[16px] text-muted lg:hidden">{category.title}</p>}

        <div data-hide-for={hideFor}>
          {isPlaceCategory(category) ? <Places category={category} sub={sub} /> : <Article category={category} sub={sub} />}
        </div>

        {hideFor && (
          <div className="mt-8 rounded-2xl bg-surface p-6" data-show-for={hideFor}>
            <p className="text-[16px] font-semibold">Not part of your booking</p>
            <p className="mt-1 text-[15px] text-muted">This section isn&rsquo;t available for reservations made through your booking site.</p>
            <Link href="/info" className={`${btn.dark} mt-4`}>
              Back to the {property.name} guide
            </Link>
          </div>
        )}
      </div>
      <Footer />
    </PageTransition>
  );
}

/* ---------- Local Area collection: photo grid ---------- */

function Places({ category, sub }: { category: Category; sub: Subcategory }) {
  return (
    <>
      <p className="mt-1.5 text-[16px] text-muted">
        {sub.topics.length} {sub.topics.length === 1 ? "place" : "places"} near {property.building}
      </p>
      {category.subcategories.length > 1 && (
        <nav aria-label="Collections" className="-mx-6 mt-6 md:-mx-10 lg:mx-0">
          <ul className="no-scrollbar flex gap-2 overflow-x-auto px-6 pb-1 md:px-10 lg:flex-wrap lg:px-0">
            {category.subcategories.map((s) => (
              <li key={s.id}>
                <Link
                  href={subcategoryHref(category, s)}
                  className={chip(s.id === sub.id)}
                  aria-current={s.id === sub.id ? "page" : undefined}
                  scroll={false}
                  replace
                >
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <ul className="mt-8 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {sub.topics.map((t) => (
          <li key={t.id}>
            <PlaceCard place={toPlaceCard(category, sub, t)} />
          </li>
        ))}
      </ul>
      <Link href="/map" className={`${btn.secondary} mt-10 w-full md:w-auto`}>
        <MapIcon className="size-[18px]" aria-hidden /> Show on the map
      </Link>
    </>
  );
}

/* ---------- Guide section: readable article ---------- */

function Article({ category, sub }: { category: Category; sub: Subcategory }) {
  const next = nextSubcategory(category, sub);
  const showIndex = sub.topics.length > 1;

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-16">
      <div className="min-w-0">
        {showIndex && (
          <nav
            aria-label="On this page"
            className="sticky top-[var(--header-h)] z-20 -mx-6 mt-4 border-b border-line bg-card/95 py-3 backdrop-blur md:-mx-10 lg:hidden"
          >
            <ul className="no-scrollbar flex gap-2 overflow-x-auto px-6 md:px-10">
              {sub.topics.map((t) => (
                <li key={t.id} data-only-unit={topicUnit(t) ?? undefined}>
                  <a href={`#topic-${t.id}`} className={chip(false)}>
                    {t.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <div className="mt-6 lg:mt-8">
          {sub.topics.map((t, i) => (
            <section
              key={t.id}
              id={`topic-${t.id}`}
              data-only-unit={topicUnit(t) ?? undefined}
              aria-labelledby={`topic-h-${t.id}`}
              className={`topic-section rounded-2xl ${i ? "mt-10 border-t border-line pt-10" : ""}`}
            >
              {(showIndex || t.title !== sub.title) && (
                <h2 id={`topic-h-${t.id}`} className="mb-4 text-[22px] font-semibold leading-tight tracking-[-0.01em]">
                  {t.title}
                </h2>
              )}
              {t.photo && (
                <div className="mb-5">
                  <PhotoFrame image={t.photo} aspect="aspect-[16/9]" sizes="(min-width: 1024px) 700px, 100vw" priority={i === 0} />
                </div>
              )}
              {t.videos?.length && !t.html?.includes(VIDEO_SPOT) ? <TopicVideos videos={t.videos} /> : null}
              {t.dynamic === "weather" && <WeatherWidget />}
              {/\{\{\s*WIFI_PASSWORD\s*\}\}/.test(t.html ?? "") && (
                <div className="mb-6">
                  <WifiCard />
                </div>
              )}
              {t.html &&
                (t.videos?.length && t.html.includes(VIDEO_SPOT) ? (
                  // Videos placed mid-topic, e.g. right under the hot water steps.
                  t.html.split(VIDEO_SPOT).map((part, j) => (
                    <div key={j}>
                      {j > 0 && (
                        <div className="mt-6">
                          <TopicVideos videos={t.videos!} />
                        </div>
                      )}
                      <TopicBody html={rewritePlaceLinks(resolveHtml(part))} />
                    </div>
                  ))
                ) : (
                  <TopicBody html={rewritePlaceLinks(resolveHtml(t.html))} />
                ))}
              {t.place && (
                <div className="mt-5">
                  <PlaceActions topicId={t.id} place={t.place} />
                </div>
              )}
            </section>
          ))}
        </div>

        {next && (
          <Link
            href={subcategoryHref(next.category, next.sub)}
            className="group mt-14 flex items-center justify-between gap-4 rounded-2xl border border-line p-5 shadow-soft transition-shadow hover:shadow-card"
            data-hide-for={next.category.hiddenForSources.join(" ") || undefined}
          >
            <span>
              <span className="block text-[13px] font-semibold uppercase tracking-wide text-muted">Up next</span>
              <span className="mt-1 block text-[17px] font-semibold">{next.sub.title}</span>
            </span>
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ink text-on-ink transition-transform group-hover:translate-x-0.5">
              <ArrowRight className="size-5" aria-hidden />
            </span>
          </Link>
        )}
      </div>

      {showIndex && (
        <aside className="hidden lg:block">
          <nav aria-label="On this page" className="sticky top-[calc(var(--header-h)+32px)] mt-8 rounded-2xl border border-line p-6 shadow-soft">
            <p className="text-[13px] font-semibold uppercase tracking-wide text-muted">On this page</p>
            <ul className="mt-3 space-y-1">
              {sub.topics.map((t) => (
                <li key={t.id} data-only-unit={topicUnit(t) ?? undefined}>
                  <a href={`#topic-${t.id}`} className="-mx-2 block rounded-lg px-2 py-1.5 text-[15px] hover:bg-surface">
                    {t.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
      )}
    </div>
  );
}
